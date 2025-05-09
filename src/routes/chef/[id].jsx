import { createSignal, onMount, Show, For } from "solid-js";
import { useParams } from "@solidjs/router";
import { supabase } from "~/lib/supabase";

export default function PerfilPublico() {
  const params = useParams();
  const [perfil, setPerfil] = createSignal(null);
  const [numRecetas, setNumRecetas] = createSignal(0);
  const [promedioValoraciones, setPromedioValoraciones] = createSignal(null);
  const [recetas, setRecetas] = createSignal([]);

  onMount(async () => {
    const userId = params.id;
    if (!userId) return;

    const { data: perfilData } = await supabase
      .from("profiles")
      .select("username, descripcion, foto, created_at")
      .eq("id", userId)
      .single();
    setPerfil(perfilData);

    const { data: recetasData, count: recetasCount } = await supabase
      .from("recetas")
      .select("id, titulo", { count: "exact" })
      .eq("id_usuario", userId)
      .eq("public", true); // solo recetas públicas
    setNumRecetas(recetasCount || 0);
    setRecetas(recetasData || []);

    // Obtener IDs de recetas públicas del usuario
    const recetaIds = recetasData.map((r) => r.id);

    if (recetaIds.length > 0) {
      const { data: valoraciones } = await supabase
        .from("valoraciones")
        .select("puntuacion, receta_id")
        .in("receta_id", recetaIds);

      if (valoraciones && valoraciones.length > 0) {
        const suma = valoraciones.reduce((acc, val) => acc + val.puntuacion, 0);
        setPromedioValoraciones((suma / valoraciones.length).toFixed(1));
      } else {
        setPromedioValoraciones("N/A");
      }
    } else {
      setPromedioValoraciones("N/A");
    }


    if (valoraciones && valoraciones.length > 0) {
      const suma = valoraciones.reduce((acc, val) => acc + val.puntuacion, 0);
      setPromedioValoraciones((suma / valoraciones.length).toFixed(1));
    } else {
      setPromedioValoraciones("N/A");
    }
  });

  return (
    <main class="min-h-screen bg-[#000000] p-8 text-gray-800"
    style={{
      "background-image":
        "url(https://images.unsplash.com/photo-1461220830992-5a8d6a54af75?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D)",
    }}
    >
      <Show when={perfil()} fallback={<p class="text-center text-gray-500">Cargando perfil...</p>}>
        {(p) => (
          <div class="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Perfil lateral */}
            <div class="bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center text-center md:col-span-1">
              <img
                src={p().foto}
                alt="Foto de perfil"
                class="rounded-full border-4 border-blue-500 mb-4"
                style="width: 120px; height: 120px; object-fit: cover;"
              />
              <h1 class="text-2xl font-bold mb-1">{p().username}</h1>
              <p class="text-sm text-gray-500 mb-2">
                Miembro desde{" "}
                {new Date(p().created_at).toLocaleDateString("es-MX", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
              <p class="text-sm text-gray-600 whitespace-pre-line">{p().descripcion}</p>

              <div class="mt-6 w-full grid grid-cols-2 gap-4">
                <div class="bg-gray-100 rounded-lg p-3">
                  <p class="text-sm text-gray-500">Recetas</p>
                  <p class="text-xl font-semibold">{numRecetas()}</p>
                </div>
                <div class="bg-gray-100 rounded-lg p-3">
                  <p class="text-sm text-gray-500">Valoración</p>
                  <p class="text-xl font-semibold">
                    {promedioValoraciones()}{" "}
                    {promedioValoraciones() !== "N/A" && <span class="text-yellow-400">★</span>}
                  </p>
                </div>
              </div>
            </div>

            {/* Recetas */}
            <div class="md:col-span-2">
              <h2 class="text-xl font-semibold mb-4 text-white">Recetas</h2>
              <Show
                when={recetas().length > 0}
                fallback={<p class="text-gray-500">Este chef aún no ha publicado recetas.</p>}
              >
                <div class="grid gap-4">
                  <For each={recetas()}>
                    {(receta) => (
                      <a
                        href={`/receta/${receta.id}`}
                        class="block bg-white p-4 rounded-xl shadow hover:shadow-md transition border border-gray-100 hover:bg-gray-50"
                      >
                        <p class="font-medium text-gray-800">{receta.titulo}</p>
                      </a>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          </div>
        )}
      </Show>
    </main>
  );
}
