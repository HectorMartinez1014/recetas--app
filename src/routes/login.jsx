import { createSignal } from "solid-js";
import { supabase } from "~/lib/supabase";
import { useNavigate } from "@solidjs/router";
import { Eye, EyeOff, Home } from "lucide-solid"; // Asegúrate de tener lucide-solid instalado


export default function Login() {
  const [email, setEmail] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [errorMsg, setErrorMsg] = createSignal("");
  const [showPassword, setShowPassword] = createSignal(false); // 👁️
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email() || !password()) {
      setErrorMsg("Por favor ingresa correo y contraseña.");
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email(),
      password: password(),
    });

    if (error) {
      setErrorMsg("Correo o contraseña incorrectos.");
    } else if (data?.session) {
      setErrorMsg("");
      navigate("/");
    } else {
      setErrorMsg("No se pudo iniciar sesión. Inténtalo de nuevo.");
    }
  };

  return (
    <main
      class="relative min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{
        "background-image":
          "url(https://images.unsplash.com/photo-1468245856972-a0333f3f8293?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D)",
      }}
    >
      {/* Capa difuminada encima de la imagen */}
      <div class="absolute inset-0 backdrop-blur-sm bg-black/50 z-0"></div>

      <div class="relative z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl p-8 text-white">
        {/* Formulario */}
        <form onSubmit={handleLogin} class="space-y-4">
          <h2 class="text-3xl font-bold text-center text-white">Iniciar Sesión</h2>
          {errorMsg() && <p class="text-red-400 text-sm">{errorMsg()}</p>}

          <input
            type="email"
            placeholder="Correo"
            value={email()}
            onInput={(e) => setEmail(e.target.value)}
            class="w-full p-3 bg-white/20 rounded placeholder-white text-white focus:outline-none focus:ring-2 focus:ring-offset-slate-800"
          />

          <div class="relative">
            <input
              type={showPassword() ? "text" : "password"}
              placeholder="Contraseña"
              value={password()}
              onInput={(e) => setPassword(e.target.value)}
              class="w-full p-3 pr-10 bg-white/20 rounded placeholder-white text-white focus:outline-none focus:ring-2 focus:ring-offset-slate-800"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword())}
              class="absolute top-1/2 right-3 transform -translate-y-1/2 text-white"
            >
              {showPassword() ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <button
            type="submit"
            class="w-full  bg-black hover:bg-gray-500 text-white py-2 rounded font-semibold transition"
          >
            Iniciar Sesión
          </button>

          <div class="text-center mt-2">
            <button
              type="button"
              onClick={() => navigate("/")}
              class="inline-flex items-center text-sm text-white hover:text-slate-800 transition"
            >
              <Home class="mr-1" size={18} />
              Volver al inicio
            </button>
          </div>
          <div class="text-center mt-2">
            <button
              type="button"
              onClick={async () => {
                if (!email()) {
                  setErrorMsg("Por favor ingresa tu correo para restablecer contraseña.");
                  return;
                }

                const { error } = await supabase.auth.resetPasswordForEmail(email(), {
                  redirectTo: "https://recetas-app-kappa.vercel.app/reset-password", // Reemplaza por tu URL real
                });

                if (error) {
                  setErrorMsg("Error al enviar el correo de recuperación.");
                } else {
                  navigate("/correo-enviado"); // Página que debes crear para mostrar el mensaje
                }
              }}
              class="inline-flex items-center text-sm text-white hover:text-slate-800 transition"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>

        </form>

        {/* Mensaje de bienvenida */}
        <div class="flex flex-col justify-center items-center text-center px-4">
          <b class="text-2xl">¡Bienvenido!</b>
          <p class="mt-2 text-white/80">
            Bienvenido a La Cava del Chef. Aquí, cada receta es un tesoro. Inicia sesión y sigue descubriendo sabores, historias y secretos culinarios.
          </p>
          <button
            type="button"
            onClick={() => navigate("/registro")}
            class="mt-6 bg-black hover:bg-gray-500 text-white py-2 px-4 rounded font-medium transition"
          >
            ¿Aún no tienes cuenta? Regístrate
          </button>
        </div>
      </div>
    </main>

  );
}