import { createSignal, onCleanup, onMount } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { supabase } from "~/lib/supabase";

export default function CheckEmail() {
  const [timer, setTimer] = createSignal(60);
  const [isResendAllowed, setIsResendAllowed] = createSignal(false);
  const [email, setEmail] = createSignal(null);

  const navigate = useNavigate();
  let interval;

  const startTimer = () => {
    clearInterval(interval);
    interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsResendAllowed(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  onMount(() => {
    // localStorage solo en el cliente
    const storedEmail = localStorage.getItem("registro_email");
    setEmail(storedEmail);
    startTimer();
  });

  onCleanup(() => clearInterval(interval));

  const handleResendEmail = async () => {
    if (!email()) {
      alert("No se puede reenviar: correo no disponible.");
      return;
    }

    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email(),
      options: {
        emailRedirectTo: "http://localhost:3000/setUsername",
      },
    });

    if (error) {
      console.error("Error al reenviar:", error.message);
      alert("Error al reenviar el correo: " + error.message);
    } else {
      console.log("Correo reenviado correctamente.");
      setTimer(60);
      setIsResendAllowed(false);
      startTimer();
    }
  };

  const handleChangeEmail = () => {
    localStorage.removeItem("registro_email");
    navigate("/registro");
  };

  return (
    <main class="min-h-screen bg-black flex flex-col overflow-hidden">
      <p class="font-merriweather text-5xl font-bold mb-4 text-center text-white mt-8">
        LA CAVA DEL CHEF
      </p>
      <div class="flex-1 flex items-center justify-center">
        <div class="text-white text-center p-8 max-w-md w-full">
          <h2 class="text-3xl font-bold mb-4 font-merriweather">Verifica tu correo</h2>
          <p class="mb-6">
            Te hemos enviado un correo de confirmación a <b>{email() || "..."}</b>. Revisa tu bandeja de entrada y confirma tu dirección de correo.
          </p>

          {timer() > 0 ? (
            <p class="text-sm text-gray-400">
              El enlace de confirmación expirará en {timer()} segundos.
            </p>
          ) : (
            isResendAllowed() && (
              <button
                onClick={handleResendEmail}
                class="bg-white text-black py-2 px-4 rounded hover:bg-gray-200 transition mt-4"
              >
                ¿No recibiste el correo? Reintentar
              </button>
            )
          )}

          <button
            onClick={() => navigate("/login")}
            class="bg-white text-black py-2 px-4 rounded hover:bg-gray-200 transition mt-4"
          >
            Volver al Login
          </button>
        </div>
      </div>

      <button
        onClick={handleChangeEmail}
        class="mt-4 text-sm text-gray-300 underline hover:text-white transition"
      >
        ¿Te equivocaste de correo? Presiona aquí...
      </button>
    </main>
  );
}
