import { createResource, createSignal, onMount, For, Show } from "solid-js";
import { supabase } from "~/lib/supabase";
import { useNavigate } from "@solidjs/router";

// Función para calcular el promedio de valoraciones
const calcPromedio = (valoraciones) => {
  const puntuaciones = (valoraciones || []).map(v => Number(v.puntuacion)).filter(p => !isNaN(p));
  if (puntuaciones.length === 0) return 0;
  return puntuaciones.reduce((sum, p) => sum + p, 0) / puntuaciones.length;
};

// Obtener recetas filtradas por usuario, categoría y orden
const fetchMisRecetas = async ([userId, categoriaId, orden]) => {
  if (!userId) return [];

  let query = supabase
    .from("recetas")
    .select(`
      id, titulo, descripcion, created_at, imagen_url, public,
      categorias(nombre),
      valoraciones(puntuacion)
    `)
    .eq("id_usuario", userId);

  if (categoriaId) query = query.eq("categoria", categoriaId);

  const { data, error } = await query;

  if (error) {
    console.error("Error al obtener recetas del usuario:", error);
    return [];
  }

  // Ordenar por promedio de valoraciones si se solicita
  if (orden === "mejor") {
    return data.sort((a, b) => calcPromedio(b.valoraciones) - calcPromedio(a.valoraciones));
  }

  // Ordenar por fecha
  return data.sort((a, b) => orden === "asc"
    ? new Date(a.created_at) - new Date(b.created_at)
    : new Date(b.created_at) - new Date(a.created_at));
};

const fetchCategorias = async () => {
  const { data, error } = await supabase.from("categorias").select("id, nombre");
  if (error) {
    console.error("Error al obtener categorías:", error);
    return [];
  }
  return data;
};

export default function MisRecetas() {
  const navigate = useNavigate();
  const [userId, setUserId] = createSignal(null);
  const [categoriaId, setCategoriaId] = createSignal(null);
  const [orden, setOrden] = createSignal("desc");
  const [searchTerm, setSearchTerm] = createSignal("");
  const [username, setUsername] = createSignal("");
  const [usuarioAutenticado, setUsuarioAutenticado] = createSignal(true);

  const [misRecetas] = createResource(() => [userId(), categoriaId(), orden()], fetchMisRecetas);
  const [categorias] = createResource(fetchCategorias);

  const filteredMisRecetas = () => {
    const term = searchTerm().toLowerCase();
    return misRecetas()?.filter((receta) =>
      receta.titulo?.toLowerCase().includes(term)
    );
  };

  onMount(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUserId(user.id);

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .single();

      if (!error) setUsername(profile.username);
    } else {
      setUsuarioAutenticado(false);
    }
  });

  return (
    <main class="min-h-screen bg-gray-100 p-6 text-black">
      <title>Mis Recetas</title>

      <Show
        when={usuarioAutenticado()}
        fallback={
          <div class="bg-white p-8 rounded-2xl shadow-xl border border-[#e3d7bf] text-center text-lg text-gray-700 flex flex-col items-center space-y-4 max-w-3xl mx-auto">
            <p class="text-xl font-semibold text-gray-800">
              Para ver tus recetas, debes iniciar sesión
            </p>
            <a
              href="/login"
              class="bg-green-700 hover:bg-green-950 text-white py-2 px-6 rounded-full text-lg font-semibold transition duration-300"
            >
              Iniciar sesión
            </a>
          </div>
        }
      >
        <>
          <h1 class="text-4xl font-bold mb-6 text-center font-merriweather">
            Recetas de {username()}
          </h1>

          {/* Filtros */}
          <div class="flex flex-wrap justify-center gap-4 mb-6">
            <select
              class="p-2 rounded border"
              onInput={(e) => setCategoriaId(e.currentTarget.value || null)}
            >
              <option value="">Todas las categorías</option>
              <For each={categorias()}>
                {(cat) => <option value={cat.id}>{cat.nombre}</option>}
              </For>
            </select>

            <select
              class="p-2 rounded border"
              onInput={(e) => setOrden(e.currentTarget.value)}
            >
              <option value="desc">Más recientes</option>
              <option value="asc">Más antiguas</option>
              <option value="mejor">Mejor valoradas</option>
            </select>
          </div>

          {/* Buscador */}
          <div class="flex justify-center mb-6">
            <input
              type="text"
              placeholder="Buscar por título"
              class="w-full max-w-md px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              onInput={(e) => setSearchTerm(e.currentTarget.value)}
            />
          </div>

          <Show when={misRecetas.loading}>
            <p class="text-center">Cargando tus recetas...</p>
          </Show>

          <Show when={filteredMisRecetas()?.length === 0 && !misRecetas.loading}>
            <p class="text-center">No se encontraron recetas.</p>
          </Show>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            <For each={filteredMisRecetas()}>
              {(receta) => {
                const valoraciones = receta.valoraciones || [];
                const puntuaciones = valoraciones
                  .map((v) => Number(v.puntuacion))
                  .filter((p) => !isNaN(p));
                const total = puntuaciones.length;
                const promedio =
                  total > 0
                    ? (puntuaciones.reduce((sum, p) => sum + p, 0) / total).toFixed(1)
                    : null;

                const esPublica =
                  receta.public === true || receta.public === "true";

                return (
                  <a
                    href={`/receta/${receta.id}`}
                    class="bg-white shadow-md rounded-xl overflow-hidden hover:shadow-lg transition-all flex flex-col"
                  >
                    <Show when={receta.imagen_url}>
                      <img
                        src={receta.imagen_url}
                        alt={`Imagen de ${receta.titulo}`}
                        class="h-48 w-full object-cover"
                      />
                    </Show>
                    <div class="p-4 flex flex-col flex-grow">
                      <h2 class="text-xl font-merriweather mb-1">{receta.titulo}</h2>
                      <p class="text-gray-600 mb-2 flex-grow">{receta.descripcion}</p>
                      <span class="text-sm px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full self-start">
                        {receta.categorias?.nombre ?? "Sin categoría"}
                      </span>
                      <p class="text-sm text-gray-500 mt-2">
                        Publicado el{" "}
                        {new Date(receta.created_at).toLocaleDateString("es-MX", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                      <div class="mt-2">
                        <p class="text-sm text-gray-600">
                          <strong>Visibilidad: </strong>
                          {esPublica ? "Pública" : "Privada"}
                        </p>
                      </div>
                      <Show when={total > 0}>
                        <p class="mt-1 text-yellow-600 text-sm">
                          ⭐ {promedio} / 5 ({total} valoración{total > 1 ? "es" : ""})
                        </p>
                      </Show>
                      <Show when={total === 0}>
                        <p class="mt-1 text-gray-400 text-sm">Sin valoraciones aún</p>
                      </Show>
                    </div>
                  </a>
                );
              }}
            </For>
          </div>
        </>
      </Show>
    </main>
  );
}