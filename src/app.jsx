import { Router } from "@solidjs/router";
import { FileRoutes } from "@solidjs/start/router";
import { Suspense } from "solid-js";
import Nav from "~/components/Nav";
import AuthRedirect from "~/components/AuthRedirect"; // Componente de redirección para autenticación
import "./app.css";

export default function App() {
  return (
    <Router
      root={(props) => (
        <>
          <Nav />
          <AuthRedirect /> {/* Redirección para manejo de autenticación */}
          <Suspense>{props.children}</Suspense> {/* Rutas cargadas dinámicamente */}
        </>
      )}
    >
      <FileRoutes /> {/* Rutas gestionadas automáticamente */}
    </Router>
  );
}
