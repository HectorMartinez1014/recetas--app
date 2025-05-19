import { createResource, createSignal, onMount, For, Show } from "solid-js";
import { supabase } from "~/lib/supabase";

// Obtener todas las categorías
const fetchCategorias = async () => {
  const { data, error } = await supabase.from("categorias").select("id, nombre");
  if (error) {
    console.error("Error al obtener categorías:", error);
    return [];
  }
  return data;
};

// Obtener recetas con filtros
const fetchRecetas = async ([categoriaId, orden]) => {
  let query = supabase
    .from("recetas")
    .select(`
      id, titulo, descripcion, categoria, imagen_url, created_at, public,
      categorias(nombre),
      profiles(username),
      valoraciones(puntuacion)
    `)
    .eq("public", true);

  if (categoriaId) {
    query = query.eq("categoria", categoriaId);
  }

  // Ordenar
  if (orden === "asc") {
    query = query.order("created_at", { ascending: true });
  } else if (orden === "desc") {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) {
    console.error("Error al obtener recetas:", error);
    return [];
  }

  // Ordenar por mejor puntuación si se seleccionó "mejor"
  if (orden === "mejor") {
    data.sort((a, b) => {
      const promA = calcPromedio(a.valoraciones);
      const promB = calcPromedio(b.valoraciones);
      return promB - promA;
    });
  }

  return data;
};

const calcPromedio = (valoraciones) => {
  const puntuaciones = (valoraciones || []).map(v => Number(v.puntuacion)).filter(p => !isNaN(p));
  if (puntuaciones.length === 0) return 0;
  return puntuaciones.reduce((sum, p) => sum + p, 0) / puntuaciones.length;
};

export default function Home() {
  const [categoriaId, setCategoriaId] = createSignal(null);
  const [orden, setOrden] = createSignal("desc");
  const [categorias] = createResource(fetchCategorias);
  const [recetas] = createResource(() => [categoriaId(), orden()], fetchRecetas);
  const [searchTerm, setSearchTerm] = createSignal("");
  const [username, setUsername] = createSignal("");
  const [isAdmin, setIsAdmin] = createSignal(false);

  onMount(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("username, role")
        .eq("id", user.id)
        .single();

      if (profile && !error) {
        setUsername(profile.username);
        setIsAdmin(profile.role === "admin");
      }
    }
  });

  const filteredRecetas = () => {
    const term = searchTerm().toLowerCase();
    return recetas()?.filter((receta) => {
      const titulo = receta.titulo?.toLowerCase() ?? "";
      const chef = receta.profiles?.username?.toLowerCase() ?? "";
      return titulo.includes(term) || chef.includes(term);
    });
  };

  return (
    <main class="min-h-screen bg-gray-100 p-6 text-black">
      <title>Inicio</title>

      <Show
        when={username()}
        fallback={
          <div class="bg-white p-6 rounded-xl shadow-md mb-6 text-center">
            <h2 class="text-2xl font-bold font-merriweather mb-2">Bienvenido a <span class="text-yellow-600">La Cava del Chef</span></h2>
            <p class="text-gray-700 mb-4">Explora deliciosas recetas o inicia sesión para personalizar tu experiencia.</p>
            <a
              href="/login"
              class="inline-block bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 px-4 rounded-full transition"
            >
              Iniciar sesión
            </a>
          </div>
        }
      >
        <div class="bg-white p-6 rounded-xl shadow-md mb-6 text-center">
          <h2 class="text-2xl font-bold font-merriweather mb-2">Bienvenido, <a href="/perfil" class="text-yellow-700">{username()}</a> 👋</h2>
          <p class="text-gray-700">
            Comienza a explorar recetas y descubre secretos culinarios
          </p>
        </div>
      </Show>


      <Show when={isAdmin()}>
        <a
          href="/admin"
          class="fixed bottom-6 right-6 bg-black text-white text-2xl px-4 py-3 rounded-3xl shadow-lg hover:bg-white hover:text-black transition z-50"
          title="Panel de administración"
        >
          🛠 Admin
        </a>
      </Show>

      <h1 class="text-5xl font-bold mb-6 text-center font-merriweather">La Cava del Chef</h1>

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

      <input
        type="text"
        placeholder="Buscar receta por título o Chef"
        class="w-full max-w-md mb-6 px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
        onInput={(e) => setSearchTerm(e.currentTarget.value)}
      />

      {/* Lista de recetas */}
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        <Show when={recetas.loading}>
          <p class="col-span-full text-center">Cargando recetas...</p>
        </Show>

        <Show when={recetas()?.length === 0}>
          <p class="col-span-full text-center">No hay recetas disponibles.</p>
        </Show>

        <For each={filteredRecetas()}>
          {(receta) => {
            const valoraciones = receta.valoraciones || [];
            const puntuaciones = valoraciones.map(v => Number(v.puntuacion)).filter(p => !isNaN(p));
            const total = puntuaciones.length;
            const promedio = total > 0
              ? (puntuaciones.reduce((sum, p) => sum + p, 0) / total).toFixed(1)
              : null;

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
                  <p class="text-black text-sm mb-1">Por el Chef: {receta.profiles?.username ?? "Anónimo"}</p>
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
                  <Show when={total > 0}>
                    <p class="mt-1 text-yellow-600 text-sm">
                      ⭐ {promedio} ({total} valoración{total > 1 ? "es" : ""})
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
    </main>
  );
}
