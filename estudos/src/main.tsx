import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";

import { Cabecalho, Rodape } from "./components/layout";
import { ProvedorAudio } from "./components/mini-player";
import { Inicio } from "./pages/inicio";
import { PaginaTrilha } from "./pages/trilha";
import { PaginaAula } from "./pages/aula";
import { NaoEncontrada } from "./pages/nao-encontrada";
import { PaginaBaile } from "./baile/pagina";
import { PaginaEncomenda } from "./pages/encomenda";
import { PoteFlutuante } from "./encomenda/fermento-vivo";
import { EfeitosDoTema } from "./especiais/efeitos";
import { buscarTrilha } from "./catalogo";
import { registrarRecuperacaoDeModulo } from "./recuperar-modulo";
import "./estudos.css";
import "./memoria.css";
import "./trilhas-novas.css";
import "./ambiente-cafe.css";
import "./components/mini-player.css";
import "./components/pomodoro.css";
import "./cantinho/cantinho.css";
import "./cantinho/ambientes.css";
import "./encomenda/encomenda.css";
import "./especiais/especiais.css";
import "./cantinho/seletor.css";
import "./escola/escola.css";

registrarRecuperacaoDeModulo();

const raiz = createRootRoute({
  component: () => (
    <ProvedorAudio>
      <div className="casca">
        <Cabecalho />
        <Outlet />
        <Rodape />
        <PoteFlutuante />
        <EfeitosDoTema />
      </div>
    </ProvedorAudio>
  ),
  notFoundComponent: NaoEncontrada,
});

const rotaInicio = createRoute({ getParentRoute: () => raiz, path: "/", component: Inicio });
const rotaBaile = createRoute({
  getParentRoute: () => raiz,
  path: "baile",
  component: PaginaBaile,
});

// O presente de fim de ano de 2026 acabou: links antigos para /presente voltam para o início.
const rotaPresente = createRoute({
  getParentRoute: () => raiz,
  path: "presente",
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});

const rotaEncomenda = createRoute({
  getParentRoute: () => raiz,
  path: "encomenda",
  component: PaginaEncomenda,
});

const rotaTrilha = createRoute({
  getParentRoute: () => raiz,
  path: "$trilha",
  component: function Trilha() {
    const { trilha } = rotaTrilha.useParams();
    return <PaginaTrilha trilha={buscarTrilha(trilha)} />;
  },
});

const rotaAula = createRoute({
  getParentRoute: () => raiz,
  path: "$trilha/$aula",
  component: function Aula() {
    const { trilha, aula } = rotaAula.useParams();
    return <PaginaAula key={`${trilha}/${aula}`} trilha={buscarTrilha(trilha)} slug={aula} />;
  },
});

const router = createRouter({
  routeTree: raiz.addChildren([
    rotaInicio,
    rotaBaile,
    rotaPresente,
    rotaEncomenda,
    rotaTrilha,
    rotaAula,
  ]),
  scrollRestoration: true,
  defaultNotFoundComponent: NaoEncontrada,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
