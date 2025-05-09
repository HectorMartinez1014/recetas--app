import { createSignal } from "solid-js";
import { supabase } from "~/lib/supabase";
import { useNavigate } from "@solidjs/router";
import { Home } from "lucide-solid";

export default function SetUsername() {
  const [username, setUsername] = createSignal("");
  const [imageUrl, setImageUrl] = createSignal("");
  const [description, setDescription] = createSignal("");
  const [errorMsg, setErrorMsg] = createSignal("");
  const navigate = useNavigate();

  const handleSetUsername = async (e) => {
    e.preventDefault();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setErrorMsg("No se encontró el usuario.");
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .upsert([
        {
          id: user.id,
          username: username(),
          foto: imageUrl(),
          descripcion: description(),
        },
      ]);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    navigate("/");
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
        <form onSubmit={handleSetUsername} class="space-y-4">
          <h2 class="text-3xl font-bold text-center text-white">Establecer Usuario</h2>
          {errorMsg() && <p class="text-red-400 text-sm">{errorMsg()}</p>}

          <input
            type="text"
            placeholder="Nombre de usuario"
            value={username()}
            onInput={(e) => setUsername(e.target.value)}
            required
            class="w-full p-3 bg-white/20 rounded placeholder-white text-white focus:outline-none focus:ring-2 focus:ring-offset-slate-800"
          />

          <input
            type="text"
            placeholder="URL de la imagen"
            value={imageUrl()}
            onInput={(e) => setImageUrl(e.target.value)}
            class="w-full p-3 bg-white/20 rounded placeholder-white text-white focus:outline-none focus:ring-2 focus:ring-offset-slate-800"
          />

          <textarea
            placeholder="Descripción"
            value={description()}
            onInput={(e) => setDescription(e.target.value)}
            class="w-full p-3 bg-white/20 rounded placeholder-white text-white focus:outline-none focus:ring-2 focus:ring-offset-slate-800"
          />

          <button
            type="submit"
            class="w-full bg-black hover:bg-gray-500 text-white py-2 rounded font-semibold transition"
          >
            Guardar datos del usuario
          </button>
        </form>

        {/* Mensaje motivacional */}
        <div class="flex flex-col justify-center items-center text-center px-4">
          <b class="text-2xl">¡Completa tu perfil!</b>
          <p class="mt-2 text-white/80">
            Establece tu nombre de usuario, añade una imagen y una breve descripción para personalizar tu perfil en La Cava del Chef.
          </p>
        </div>
      </div>
    </main>
  );
}
