import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

import { Cabecalho, Rodape } from "./components/layout";
import { ProvedorAudio } from "./components/mini-player";
import { Inicio } from "./pages/inicio";
import { PaginaTrilha } from "./pages/trilha";
import { PaginaAula } from "./pages/aula";
import { NaoEncontrada } from "./pages/nao-encontrada";
import { PaginaEncomenda } from "./pages/encomenda";
import { PoteFlutuante } from "./encomenda/fermento-vivo";
import { EfeitosDoTema } from "./especiais/efeitos";
import { FaixaDeFimDeAno } from "./fim-de-ano/faixa";
import { PaginaPresente } from "./presente/pagina";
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
import "./fim-de-ano/faixa.css";
import "./presente/presente.css";

registrarRecuperacaoDeModulo();

const raiz = createRootRoute({
  component: () => (
    <ProvedorAudio>
      <FaixaDeFimDeAno />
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

const rotaPresente = createRoute({
  getParentRoute: () => raiz,
  path: "presente",
  component: PaginaPresente,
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
  routeTree: raiz.addChildren([rotaInicio, rotaPresente, rotaEncomenda, rotaTrilha, rotaAula]),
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
