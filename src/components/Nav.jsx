import { useLocation } from "@solidjs/router";

export default function Nav() {
  const location = useLocation();
  const hiddenNavRoutes = ["/login", "/registro", "/mensaje-correo", "/reset-password", "/correo-enviado", "/setUsername"];
  const showNav = () => !hiddenNavRoutes.includes(location.pathname);

  const active = (path) => location.pathname === path;

  return (
    <>
      {showNav() && (
        <nav class="bg-black">
          <ul class="container flex items-center p-3 text-gray-200">
            <li class="mx-1.5 sm:mx-6">
              <a
                href="/"
                class={`transition-colors duration-200 ${
                  active("/") ? "text-[#6B4226] border-[#6B4226]" : "border-transparent hover:text-[#6B4226] hover:border-[#6B4226]"
                }`}
              >
                INICIO
              </a>
            </li>
            <li class="mx-1.5 sm:mx-6">
              <a
                href="/nueva"
                class={`transition-colors duration-200 ${
                  active("/nueva") ? "text-[#6B4226] border-[#6B4226]" : "border-transparent hover:text-[#6B4226] hover:border-[#6B4226]"
                }`}
              >
                AGREGAR RECETA
              </a>
            </li>
            <li class="mx-1.5 sm:mx-6">
              <a
                href="/mis-recetas"
                class={`transition-colors duration-200 ${
                  active("/mis-recetas") ? "text-[#6B4226] border-[#6B4226]" : "border-transparent hover:text-[#6B4226] hover:border-[#6B4226]"
                }`}
              >
                MIS RECETAS
              </a>
            </li>
            <li class="mx-1.5 sm:mx-6">
              <a
                href="/perfil"
                class={`transition-colors duration-200 ${
                  active("/perfil") ? "text-[#6B4226] border-[#6B4226]" : "border-transparent hover:text-[#6B4226] hover:border-[#6B4226]"
                }`}
              >
                MI PERFIL
              </a>
            </li>
          </ul>
        </nav>
      )}
    </>
  );
}
