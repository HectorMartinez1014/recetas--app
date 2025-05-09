import { createSignal, createResource, For } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { supabase } from "~/lib/supabase";
import { onMount, Show } from "solid-js";

// Función para obtener las categorías
const fetchCategorias = async () => {
  const { data, error } = await supabase.from("categorias").select("id, nombre");
  if (error) {
    console.error("Error al obtener categorías:", error.message);
    return [];
  }
  return data;
};

export default function NuevaReceta() {
  const [titulo, setTitulo] = createSignal("");
  const [descripcion, setDescripcion] = createSignal("");
  const [categoriaId, setCategoriaId] = createSignal("");
  const [ingredientes, setIngredientes] = createSignal([]);
  const [nombreIngrediente, setNombreIngrediente] = createSignal("");
  const [cantidadIngrediente, setCantidadIngrediente] = createSignal("");
  const [recomendaciones, setRecomendaciones] = createSignal("");
  const [imagenUrl, setImagenUrl] = createSignal("");
  const [pasos, setPasos] = createSignal([]);
  const [descripcionPaso, setDescripcionPaso] = createSignal("");
  const [tituloPaso, setTituloPaso] = createSignal("");  // Nuevo campo de título para cada paso
  const [categorias] = createResource(fetchCategorias);
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = createSignal(false);
  const [user, setUser] = createSignal(null);
  const [publica, setPublica] = createSignal(true); // marcada por defecto


  onMount(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  });
  
  // Función para agregar un ingrediente a la lista
  const agregarIngrediente = () => {
    if (nombreIngrediente() && cantidadIngrediente()) {
      setIngredientes([ ...ingredientes(), { nombre: nombreIngrediente(), cantidad: cantidadIngrediente() } ]);
      setNombreIngrediente("");
      setCantidadIngrediente("");
    } else {
      alert("Por favor ingresa el nombre y la cantidad del ingrediente");
    }
  };

  // Función para eliminar un ingrediente de la lista
  const eliminarIngrediente = (index) => {
    const nuevosIngredientes = ingredientes().filter((_, i) => i !== index);
    setIngredientes(nuevosIngredientes);
  };

  // Función para agregar un paso a la lista
  const agregarPaso = () => {
    if (descripcionPaso() && tituloPaso()) {
      setPasos([ ...pasos(), { titulo: tituloPaso(), descripcion: descripcionPaso(), orden: pasos().length + 1 } ]);
      setTituloPaso("");  // Limpiar el campo título
      setDescripcionPaso("");  // Limpiar el campo descripción
    } else {
      alert("Por favor ingresa el título y la descripción del paso");
    }
  };

  // Función para eliminar un paso de la lista
  const eliminarPaso = (index) => {
    const nuevosPasos = pasos().filter((_, i) => i !== index);
    setPasos(nuevosPasos);
    // Reasignamos el orden de los pasos después de eliminar uno
    setPasos(nuevosPasos.map((p, i) => ({ ...p, orden: i + 1 })));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting()) return;
    setIsSubmitting(true);
  
    try {
      // Obtener el usuario actual
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("No has iniciado sesión.");
        return;
      }
  
      // Insertar receta
      const { data: recetaInsertada, error: recetaError } = await supabase
        .from("recetas")
        .insert({
          titulo: titulo(),
          descripcion: descripcion(),
          categoria: categoriaId(),
          imagen_url: imagenUrl() || null,
          recomendaciones: recomendaciones(),
          id_usuario: user.id,
          public: publica()
        })
        .select("id")
        .single();
  
      if (recetaError) {
        console.error("Error al insertar receta:", recetaError.message);
        return;
      }
  
      const recetaId = recetaInsertada.id;
  
      // Insertar ingredientes
      if (ingredientes().length > 0) {
        const ingredientesData = ingredientes().map((i) => ({
          receta_id: recetaId,
          nombre: i.nombre,
          cantidad: i.cantidad,
        }));
        const { error: ingredientesError } = await supabase
          .from("ingredientes")
          .insert(ingredientesData);
        if (ingredientesError) {
          console.error("Error al insertar ingredientes:", ingredientesError.message);
          return;
        }
      }
  
      // Insertar pasos
      if (pasos().length > 0) {
        const pasosData = pasos().map((p) => ({
          receta_id: recetaId,
          titulo: p.titulo,
          descripcion: p.descripcion,
          orden: p.orden,
        }));
        const { error: pasosError } = await supabase
          .from("pasos")
          .insert(pasosData);
        if (pasosError) {
          console.error("Error al insertar pasos:", pasosError.message);
          return;
        }
      }
  
      console.log("Receta guardada correctamente");
      navigate("/");
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <main class="p-6 min-h-screen bg-gradient-to-r from-[#f1f1f1] to-[#f7f7f7]">
      <title>Nueva Receta</title>
      <div class="max-w-4xl mx-auto bg-white p-8 rounded-3xl shadow-xl">
        <h1 class="text-3xl font-bold text-center text-black mb-6">Agregar Nueva Receta</h1>
        <Show
          when={user()}
          fallback={
            <div class="bg-white p-8 rounded-xl shadow-lg border border-[#e1e1e1] text-center text-lg text-gray-700 flex flex-col items-center space-y-4">
              <p class="text-xl font-semibold text-gray-800">Por favor, inicia sesión para continuar</p>
              <a
                href="/login"
                class="bg-green-700 hover:bg-green-950 text-white py-2 px-8 rounded-full text-lg font-semibold transition duration-300"
              >
                Iniciar sesión
              </a>
            </div>
          }
        >
          <form onSubmit={handleSubmit} class="space-y-6">
            {/* Título */}
            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Título</label>
              <input
                type="text"
                value={titulo()}
                onInput={(e) => setTitulo(e.target.value)}
                class="border border-[#bdc3c7] rounded-lg p-4 w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 text-black transition-all"
                required
              />
            </div>

            {/* Descripción */}
            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Descripción</label>
              <textarea
                value={descripcion()}
                onInput={(e) => setDescripcion(e.target.value)}
                class="border border-[#bdc3c7] rounded-lg p-4 w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 text-black transition-all"
                rows="4"
              />
            </div>

            {/* Categoría */}
            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Categoría</label>
              <select
                value={categoriaId()}
                onChange={(e) => setCategoriaId(e.target.value)}
                class="border border-[#bdc3c7] rounded-lg p-4 w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 text-black transition-all"
                required
              >
                <option value="">Selecciona una categoría</option>
                <For each={categorias()}>
                  {(cat) => <option value={cat.id}>{cat.nombre}</option>}
                </For>
              </select>
            </div>

            {/* Ingredientes */}
            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Ingredientes</label>
              <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <input
                  type="text"
                  value={nombreIngrediente()}
                  onInput={(e) => setNombreIngrediente(e.target.value)}
                  class="border border-[#bdc3c7] p-4 rounded-lg w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 text-black transition-all"
                  placeholder="Nombre"
                />
                <input
                  type="text"
                  value={cantidadIngrediente()}
                  onInput={(e) => setCantidadIngrediente(e.target.value)}
                  class="border border-[#bdc3c7] p-4 rounded-lg w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 text-black transition-all"
                  placeholder="Cantidad"
                />
                <button
                  type="button"
                  onClick={agregarIngrediente}
                  class="bg-green-700 hover:bg-green-950 text-white py-3 px-6 rounded-lg shadow-md transition duration-300"
                >
                  Agregar
                </button>
              </div>
              <ul class="list-disc pl-6">
                <For each={ingredientes()}>
                  {(ingrediente, index) => (
                    <li class="flex justify-between items-center text-gray-700">
                      {ingrediente.nombre} - {ingrediente.cantidad}
                      <button
                        type="button"
                        onClick={() => eliminarIngrediente(index())}
                        class="text-red-600 hover:text-red-800"
                      >
                        Eliminar
                      </button>
                    </li>
                  )}
                </For>
              </ul>
            </div>

            {/* Pasos */}
            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Pasos</label>
              <div class="space-y-4">
              <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">

                  <input
                    type="text"
                    value={tituloPaso()}
                    onInput={(e) => setTituloPaso(e.target.value)}
                    class="border border-[#bdc3c7] p-4 rounded-lg w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 text-black transition-all"
                    placeholder="Título del paso"
                  />
                  <input
                    type="text"
                    value={descripcionPaso()}
                    onInput={(e) => setDescripcionPaso(e.target.value)}
                    class="border border-[#bdc3c7] p-4 rounded-lg w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 text-black transition-all"
                    placeholder="Descripción del paso"
                  />
                  <button
                    type="button"
                    onClick={agregarPaso}
                    class="bg-green-700 hover:bg-green-950 text-white py-3 px-6 rounded-lg shadow-md transition duration-300"
                  >
                    Agregar
                  </button>
                </div>
                <ol class="list-decimal pl-6">
                  <For each={pasos()}>
                    {(paso, index) => (
                      <li class="flex justify-between items-center text-gray-700">
                        <span><strong>{paso.titulo}:</strong> {paso.descripcion}</span>
                        <button
                          type="button"
                          onClick={() => eliminarPaso(index())}
                          class="text-red-600 hover:text-red-800"
                        >
                          Eliminar
                        </button>
                      </li>
                    )}
                  </For>
                </ol>
              </div>
            </div>

            {/* Imagen URL */}
            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">URL de imagen (opcional)</label>
              <input
                type="text"
                value={imagenUrl()}
                onInput={(e) => setImagenUrl(e.target.value)}
                class="border border-[#bdc3c7] p-4 rounded-lg w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 text-black transition-all"
              />
            </div>

            {/* Recomendaciones */}
            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Recomendaciones</label>
              <textarea
                value={recomendaciones()}
                onInput={(e) => setRecomendaciones(e.target.value)}
                class="border border-[#bdc3c7] rounded-lg p-4 w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 text-black transition-all"
                placeholder="Consejos, variaciones o sugerencias para esta receta"
              />
            </div>

            {/* Hacer pública */}
            <div class="flex items-center">
              <input
                type="checkbox"
                id="publica"
                checked={publica()}
                onChange={(e) => setPublica(e.target.checked)}
                class="mr-3 h-5 w-5 text-green-700 focus:ring-green-500 border-gray-300 rounded"
              />
              <label for="publica" class="text-lg text-[#34495e] font-semibold">
                Receta pública
              </label>
            </div>

            {/* Botón */}
            <div class="text-center">
              <button
                type="submit"
                disabled={isSubmitting()}
                class="bg-green-700 hover:bg-green-950 text-white py-3 px-8 rounded-lg shadow-md font-semibold transition-all duration-300 disabled:opacity-50"
              >
                {isSubmitting() ? "Guardando..." : "Guardar Receta"}
              </button>
            </div>
          </form>
        </Show>
      </div>
    </main>
  );
}
