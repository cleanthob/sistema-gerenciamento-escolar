import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { NextResponse, type NextRequest } from "next/server";

const cookieName = "school_session";
const staffRoles = new Set(["ADMIN", "DIRECTOR", "TEACHER"]);

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const isAdminArea = pathname === "/admin" || pathname.startsWith("/admin/");

  const isStudentArea =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  const isAdminLogin = pathname === "/login/admin";
  const isStudentLogin = pathname === "/login";
  const isLoginPage = isAdminLogin || isStudentLogin;

  if (!isAdminArea && !isStudentArea && !isLoginPage) {
    return NextResponse.next();
  }

  const secret = process.env.AUTH_SECRET;
  const token = request.cookies.get(cookieName)?.value;

  // Sem segredo válido ou cookie, permite acessar o login.
  if (!secret || secret.length < 32 || !token) {
    if (isLoginPage) {
      return NextResponse.next();
    }

    return redirectUnauthorized(
      request,
      isAdminArea ? "/login/admin" : "/login",
    );
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { algorithms: ["HS256"] },
    );

    const userId = payload.sub;
    const tokenRole = payload.role;

    if (typeof userId !== "string" || typeof tokenRole !== "string") {
      throw new Error("Sessão inválida.");
    }

    let role: string | null = null;

    // Estudantes são consultados no modelo Student.
    if (tokenRole === "STUDENT") {
      const student = await prisma.student.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
          status: true,
        },
      });

      if (!student || student.status !== "ACTIVE") {
        const response = isLoginPage
          ? NextResponse.next()
          : redirectUnauthorized(request, "/login");

        response.cookies.delete(cookieName);
        return response;
      }

      role = "STUDENT";
    } else {
      // Funcionários são consultados no modelo User.
      const user = await prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
          role: true,
          active: true,
        },
      });

      if (!user || !user.active) {
        const response = isLoginPage
          ? NextResponse.next()
          : redirectUnauthorized(
              request,
              isAdminArea ? "/login/admin" : "/login",
            );

        response.cookies.delete(cookieName);
        return response;
      }

      role = user.role;
    }

    // Redireciona usuários autenticados que acessam as páginas de login.
    if (isLoginPage) {
      if (isAdminLogin && staffRoles.has(role)) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }

      if (isStudentLogin && role === "STUDENT") {
        if (payload.mustChangePassword === true) {
          return NextResponse.redirect(
            new URL("/login/change-password", request.url),
          );
        }

        return NextResponse.redirect(new URL("/dashboard", request.url));
      }

      return NextResponse.next();
    }

    // Verifica as permissões das áreas protegidas.
    const hasAccess = isAdminArea ? staffRoles.has(role) : role === "STUDENT";

    // Impede que estudantes ignorem a troca obrigatória de senha.
    if (
      role === "STUDENT" &&
      payload.mustChangePassword === true &&
      isStudentArea
    ) {
      return NextResponse.redirect(
        new URL("/login/change-password", request.url),
      );
    }

    if (hasAccess) {
      return NextResponse.next();
    }
  } catch (error) {
    console.error("[AUTH PROXY ERROR]", error);

    if (isLoginPage) {
      return NextResponse.next();
    }

    const response = redirectUnauthorized(
      request,
      isAdminArea ? "/login/admin" : "/login",
    );

    response.cookies.delete(cookieName);
    return response;
  }

  return NextResponse.redirect(new URL("/unauthorized", request.url));
}

function redirectUnauthorized(request: NextRequest, loginPath: string) {
  const target = new URL(loginPath, request.url);
  target.searchParams.set("error", "unauthorized");

  return NextResponse.redirect(target);
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/login", "/login/admin"],
};
