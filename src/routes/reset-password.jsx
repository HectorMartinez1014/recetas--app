import { createSignal } from "solid-js";
import { supabase } from "~/lib/supabase";
import { useNavigate } from "@solidjs/router";
import { Eye, EyeOff } from "lucide-solid";

export default function ResetPassword() {
  const [newPassword, setNewPassword] = createSignal("");
  const [confirmPassword, setConfirmPassword] = createSignal("");
  const [message, setMessage] = createSignal("");
  const [error, setError] = createSignal("");
  const [showNewPassword, setShowNewPassword] = createSignal(false);
  const [showConfirmPassword, setShowConfirmPassword] = createSignal(false);
  const navigate = useNavigate();

  const handleReset = async (e) => {
    e.preventDefault();

    if (newPassword().length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (newPassword() !== confirmPassword()) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword(),
    });

    if (updateError) {
      setError("Hubo un error al actualizar la contraseña.");
      return;
    }

    setError("");
    setMessage("✅ Contraseña actualizada correctamente.");
    setTimeout(() => navigate("/login"), 2500);
  };

  return (
    <main class="min-h-screen flex items-center justify-center bg-gray-100 px-4 text-black">
      <div class="bg-white p-6 sm:p-8 rounded shadow-md w-full max-w-sm sm:max-w-md">
        <h2 class="text-xl sm:text-2xl font-bold mb-4">Restablecer contraseña</h2>
        <p class="mb-4 text-gray-600 text-sm sm:text-base">
          Ingresa tu nueva contraseña para continuar.
        </p>

        {error() && <p class="text-red-500 text-sm mb-2">{error()}</p>}
        {message() && <p class="text-green-600 text-sm mb-2">{message()}</p>}

        <form onSubmit={handleReset} class="space-y-4">
          {/* Nueva contraseña */}
          <div class="relative">
            <input
              type={showNewPassword() ? "text" : "password"}
              placeholder="Nueva contraseña"
              value={newPassword()}
              onInput={(e) => setNewPassword(e.target.value)}
              class="w-full p-3 border rounded pr-10 text-sm sm:text-base"
              required
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600"
              onClick={() => setShowNewPassword(!showNewPassword())}
              aria-label="Mostrar u ocultar contraseña"
            >
              {showNewPassword() ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Confirmar contraseña */}
          <div class="relative">
            <input
              type={showConfirmPassword() ? "text" : "password"}
              placeholder="Confirmar contraseña"
              value={confirmPassword()}
              onInput={(e) => setConfirmPassword(e.target.value)}
              class="w-full p-3 border rounded pr-10 text-sm sm:text-base"
              required
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600"
              onClick={() => setShowConfirmPassword(!showConfirmPassword())}
              aria-label="Mostrar u ocultar confirmación"
            >
              {showConfirmPassword() ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button
            type="submit"
            class="w-full bg-black text-white py-2 rounded text-sm sm:text-base hover:bg-gray-800 transition"
          >
            Guardar nueva contraseña
          </button>
        </form>
      </div>
    </main>
  );
}
