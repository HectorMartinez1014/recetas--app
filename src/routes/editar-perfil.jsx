import { createSignal, onMount } from "solid-js";
import { supabase } from "~/lib/supabase";
import { useNavigate } from "@solidjs/router";

export default function EditarPerfil() {
  const [perfil, setPerfil] = createSignal({ username: "", descripcion: "", foto: "" });
  const [error, setError] = createSignal(null);
  const [mensaje, setMensaje] = createSignal("");
  const navigate = useNavigate();

  onMount(async () => {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      setError("No se pudo obtener el usuario.");
      return;
    }

    const { data, error: perfilError } = await supabase
      .from("profiles")
      .select("username, descripcion, foto")
      .eq("id", user.id)
      .single();

    if (perfilError) {
      setError("No se pudo cargar el perfil.");
    } else {
      setPerfil(data);
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { data: { user } } = await supabase.auth.getUser();
    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        username: perfil().username,
        descripcion: perfil().descripcion,
        foto: perfil().foto,
      })
      .eq("id", user.id);

    if (updateError) {
      setError("Error al guardar los cambios.");
    } else {
      setMensaje("Perfil actualizado correctamente.");
      setTimeout(() => navigate("/perfil"), 1500);
    }
  };

  return (
    <main class="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 p-8 text-white flex justify-center items-center"
    style={{
      "background-image":
        "url(https://images.unsplash.com/photo-1461220830992-5a8d6a54af75?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D)",
    }}
    >
      <div class="w-full max-w-3xl bg-white rounded-2xl shadow-2xl p-8 text-gray-800 space-y-6">
        <h1 class="text-3xl font-extrabold text-center text-black">Editar Perfil</h1>

        {error() && <p class="text-red-500 text-center">{error()}</p>}
        {mensaje() && <p class="text-green-600 text-center">{mensaje()}</p>}

        <form onSubmit={handleSubmit} class="space-y-5">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Nombre de usuario</label>
            <input
              type="text"
              value={perfil().username}
              onInput={(e) => setPerfil({ ...perfil(), username: e.target.value })}
              class="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Descripción</label>
            <textarea
              value={perfil().descripcion}
              onInput={(e) => setPerfil({ ...perfil(), descripcion: e.target.value })}
              rows="4"
              class="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">URL de la foto</label>
            <input
              type="text"
              value={perfil().foto}
              onInput={(e) => setPerfil({ ...perfil(), foto: e.target.value })}
              class="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {perfil().foto && (
            <div class="flex justify-center">
                <img
                src={perfil().foto}
                alt="Foto de perfil"
                class="rounded-full border-4 border-blue-500 mb-4"
                style="width: 120px; height: 120px; object-fit: cover;"
              />
            </div>
            )}


          <div class="text-center">
            <button
              type="submit"
              class="bg-black hover:bg-emerald-950 transition text-white font-semibold px-6 py-2 rounded-full shadow-lg"
            >
              Guardar Cambios
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
