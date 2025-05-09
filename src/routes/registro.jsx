import { createSignal } from "solid-js";
import { supabase } from "~/lib/supabase";
import { useNavigate } from "@solidjs/router";

export default function Register() {
  const [email, setEmail] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [confirmPassword, setConfirmPassword] = createSignal("");
  const [errorMsg, setErrorMsg] = createSignal("");
  const [showPassword, setShowPassword] = createSignal(false);
  const [showConfirmPassword, setShowConfirmPassword] = createSignal(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password() !== confirmPassword()) {
      setErrorMsg("Las contraseñas no coinciden.");
      return;
    }

    const { error } = await supabase.auth.signUp({
      email: email(),
      password: password(),
      options: {
        emailRedirectTo: "https://recetas-app-kappa.vercel.app/setUsername",
      },
    });
    

    if (error) {
      setErrorMsg(error.message);
    } else {
      localStorage.setItem("registro_email", email());
      navigate("/mensaje-correo");
    }
  };

  const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="white">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );

  const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="white">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.956 9.956 0 012.225-3.592m1.878-1.878A9.956 9.956 0 0112 5c4.478 0 8.268 2.943 9.542 7a9.97 9.97 0 01-4.222 5.255M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3l18 18" />
    </svg>
  );

  return (
    <main
      class="relative min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{
        "background-image":
          "url(https://images.unsplash.com/photo-1468245856972-a0333f3f8293?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D)",
      }}
    >
      <div class="absolute inset-0 backdrop-blur-sm bg-black/50 z-0"></div>

      <div class="relative z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl p-8 text-white">
        {/* Formulario de registro */}
        <form onSubmit={handleRegister} class="space-y-4">
          <h2 class="text-3xl font-bold text-center">Crear Cuenta</h2>
          {errorMsg() && (
            <p class="text-red-400 text-sm text-center">{errorMsg()}</p>
          )}

          <input
            type="email"
            placeholder="Correo electrónico"
            value={email()}
            onInput={(e) => setEmail(e.target.value)}
            class="w-full p-3 bg-white/20 rounded placeholder-white text-white focus:outline-none"
          />

          <div class="relative">
            <input
              type={showPassword() ? "text" : "password"}
              placeholder="Contraseña"
              value={password()}
              onInput={(e) => setPassword(e.target.value)}
              class="w-full p-3 pr-10 bg-white/20 rounded placeholder-white text-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword())}
              class="absolute top-1/2 right-3 transform -translate-y-1/2"
              aria-label="Mostrar contraseña"
            >
              {showPassword() ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>

          <div class="relative">
            <input
              type={showConfirmPassword() ? "text" : "password"}
              placeholder="Confirmar contraseña"
              value={confirmPassword()}
              onInput={(e) => setConfirmPassword(e.target.value)}
              class="w-full p-3 pr-10 bg-white/20 rounded placeholder-white text-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword())}
              class="absolute top-1/2 right-3 transform -translate-y-1/2"
              aria-label="Mostrar confirmar contraseña"
            >
              {showConfirmPassword() ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>

          <button
            type="submit"
            class="w-full bg-black hover:bg-gray-500 text-white py-2 rounded font-semibold transition"
          >
            Registrarse
          </button>
        </form>

        {/* Mensaje de bienvenida */}
        <div class="flex flex-col justify-center items-center text-center px-4">
          <b class="text-2xl">¡Bienvenido!</b>
          <p class="mt-2 text-white/80">
            Únete a La Cava del Chef. Regístrate y comienza tu viaje culinario explorando recetas únicas, consejos y secretos de cocina.
          </p>
          <button
            type="button"
            onClick={() => navigate("/login")}
            class="mt-6 bg-black hover:bg-gray-500 text-white py-2 px-4 rounded font-medium transition"
          >
            Volver al login
          </button>
        </div>
      </div>
    </main>
  );
}
