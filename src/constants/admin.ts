import {
  BookOpen01Icon,
  Calendar03Icon,
  ChartColumnIcon,
  Home01Icon,
  AccessIcon,
  UserGroupIcon,
  UserMultipleIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
export const navigationAdminPage = [
  {
    label: "Visão geral",
    description: "Acompanhe os principais indicadores e informações da escola.",
    href: "/admin",
    icon: Home01Icon,
  },
  {
    label: "Controle de entrada",
    description: "Verifique se o(a) aluno(a) está liberado(a) para entrar na escola.",
    href: "/admin/entry-check",
    icon: AccessIcon,
  },
  {
    label: "Equipe escolar",
    description: "Gerencie os usuários e os acessos da equipe escolar.",
    href: "/admin/users",
    icon: UserGroupIcon,
  },
  {
    label: "Alunos(as)",
    description: "Cadastre alunos(as) e consulte seus dados escolares.",
    href: "/admin/students",
    icon: UserMultipleIcon,
  },
  {
    label: "Presença",
    description: "Acompanhe a frequência e as faltas dos(as) alunos(as).",
    href: "/admin/attendance",
    icon: ChartColumnIcon,
  },
  {
    label: "Notas",
    description: "Consulte e gerencie notas e avaliações escolares.",
    href: "/admin/grades",
    icon: BookOpen01Icon,
  },
  {
    label: "Aulas",
    description: "Consulte e organize as aulas e seus horários.",
    href: "/admin/lessons",
    icon: Calendar03Icon,
  },
  {
    label: "Pagamentos",
    description: "Acompanhe os pagamentos e as pendências financeiras.",
    href: "/admin/payments",
    icon: Wallet01Icon,
  },
  {
    label: "Ocorrências",
    description: "Registre e consulte ocorrências relacionadas aos(às) alunos(as).",
    href: "/admin/incidents",
    icon: BookOpen01Icon,
  },
];
