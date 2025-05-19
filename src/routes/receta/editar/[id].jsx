import { createSignal, onMount, For, Show } from "solid-js";
import { useNavigate, useParams } from "@solidjs/router";
import { supabase } from "~/lib/supabase";

export default function EditarReceta() {
  const [titulo, setTitulo] = createSignal("");
  const [descripcion, setDescripcion] = createSignal("");
  const [categoriaId, setCategoriaId] = createSignal("");
  const [ingredientes, setIngredientes] = createSignal([]);
  const [nombreIngrediente, setNombreIngrediente] = createSignal("");
  const [cantidadIngrediente, setCantidadIngrediente] = createSignal("");
  const [recomendaciones, setRecomendaciones] = createSignal("");
  const [imagenUrl, setImagenUrl] = createSignal("");
  const [pasos, setPasos] = createSignal([]);
  const [tituloPaso, setTituloPaso] = createSignal("");
  const [descripcionPaso, setDescripcionPaso] = createSignal("");
  const [categorias, setCategorias] = createSignal([]);
  const [user, setUser] = createSignal(null);
  const [isSubmitting, setIsSubmitting] = createSignal(false);
  const [publica, setPublica] = createSignal(true); // marcada por defecto


  const navigate = useNavigate();
  const params = useParams();
  const recetaId = params.id;

  onMount(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  
    // Primero las categorías
    const { data: catData } = await supabase.from("categorias").select("id, nombre");
    setCategorias(catData || []);
  
    // Luego la receta
    const { data: receta } = await supabase.from("recetas").select("*").eq("id", recetaId).single();
    if (receta) {
      setTitulo(receta.titulo);
      setDescripcion(receta.descripcion);
      setCategoriaId(String(receta.categoria)); // ahora sí puede coincidir con una opción
      setImagenUrl(receta.imagen_url || "");
      setRecomendaciones(receta.recomendaciones || "");
      setPublica(receta.public);
    }
  
    const { data: ingData } = await supabase.from("ingredientes").select("nombre, cantidad").eq("receta_id", recetaId);
    setIngredientes(ingData || []);
  
    const { data: pasosData } = await supabase.from("pasos").select("titulo, descripcion, orden").eq("receta_id", recetaId).order("orden");
    setPasos(pasosData || []);
  });
  

  const agregarIngrediente = () => {
    if (nombreIngrediente() && cantidadIngrediente()) {
      setIngredientes([...ingredientes(), { nombre: nombreIngrediente(), cantidad: cantidadIngrediente() }]);
      setNombreIngrediente("");
      setCantidadIngrediente("");
    }
  };

  const eliminarIngrediente = (index) => {
    setIngredientes(ingredientes().filter((_, i) => i !== index));
  };

  const agregarPaso = () => {
    if (tituloPaso() && descripcionPaso()) {
      setPasos([...pasos(), { titulo: tituloPaso(), descripcion: descripcionPaso(), orden: pasos().length + 1 }]);
      setTituloPaso("");
      setDescripcionPaso("");
    }
  };

  const eliminarPaso = (index) => {
    const nuevosPasos = pasos().filter((_, i) => i !== index);
    setPasos(nuevosPasos.map((p, i) => ({ ...p, orden: i + 1 })));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    await supabase.from("recetas").update({
      titulo: titulo(),
      descripcion: descripcion(),
      categoria: categoriaId(),
      imagen_url: imagenUrl() || null,
      recomendaciones: recomendaciones(),
      public: publica(),
    }).eq("id", recetaId);

    await supabase.from("ingredientes").delete().eq("receta_id", recetaId);
    if (ingredientes().length > 0) {
      await supabase.from("ingredientes").insert(
        ingredientes().map(i => ({ receta_id: recetaId, ...i }))
      );
    }

    await supabase.from("pasos").delete().eq("receta_id", recetaId);
    if (pasos().length > 0) {
      await supabase.from("pasos").insert(
        pasos().map(p => ({ receta_id: recetaId, ...p }))
      );
    }

    navigate("/");
    setIsSubmitting(false);
  };

  return (
    <main class="p-6 min-h-screen bg-gradient-to-r from-[#f1f1f1] to-[#f7f7f7]">
      <div class="max-w-4xl mx-auto bg-white p-8 rounded-3xl shadow-xl">
        <h1 class="text-3xl font-bold text-center text-black mb-6">Editar Receta</h1>

        <Show
          when={user()}
          fallback={<p class="text-center text-red-600">Debes iniciar sesión para editar recetas.</p>}
        >
          <form onSubmit={handleSubmit} class="space-y-6">
            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Título</label>
              <input value={titulo()} onInput={e => setTitulo(e.target.value)} class="border border-[#bdc3c7] rounded-lg p-4 w-full text-black focus:outline-none focus:ring-2 focus:ring-neutral-900" required />
            </div>

            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Descripción</label>
              <textarea value={descripcion()} onInput={e => setDescripcion(e.target.value)} class="border border-[#bdc3c7] rounded-lg p-4 w-full text-black focus:outline-none focus:ring-2 focus:ring-neutral-900" rows="4" />
            </div>

            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Categoría</label>
              <select value={categoriaId()} onChange={e => setCategoriaId(e.target.value)} class="border border-[#bdc3c7] rounded-lg p-4 w-full text-black focus:outline-none focus:ring-2 focus:ring-neutral-900" required>
                <option value="">Selecciona una categoría</option>
                <For each={categorias()}>{cat => <option value={String(cat.id)}>{cat.nombre}</option>}</For>
              </select>

            </div>

            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Ingredientes</label>
              <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <input value={nombreIngrediente()} onInput={e => setNombreIngrediente(e.target.value)} placeholder="Nombre" class="border border-[#bdc3c7] p-4 rounded-lg w-full text-black focus:outline-none focus:ring-2 focus:ring-neutral-900" />
                <input value={cantidadIngrediente()} onInput={e => setCantidadIngrediente(e.target.value)} placeholder="Cantidad" class="border border-[#bdc3c7] p-4 rounded-lg w-full text-black focus:outline-none focus:ring-2 focus:ring-neutral-900" />
                <button type="button" onClick={agregarIngrediente} class="bg-green-700 hover:bg-green-950 text-white py-3 px-6 rounded-lg">Agregar</button>
              </div>
              <ul class="list-disc pl-6">
                <For each={ingredientes()}>{(ing, i) => (
                  <li class="flex justify-between items-center text-gray-700">
                    {ing.nombre} - {ing.cantidad}
                    <button type="button" onClick={() => eliminarIngrediente(i())} class="text-red-600 hover:text-red-800">Eliminar</button>
                  </li>
                )}</For>
              </ul>
            </div>

            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Pasos</label>
              <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <input value={tituloPaso()} onInput={e => setTituloPaso(e.target.value)} placeholder="Título del paso" class="border border-[#bdc3c7] p-4 rounded-lg w-full text-black focus:outline-none focus:ring-2 focus:ring-neutral-900" />
                <input value={descripcionPaso()} onInput={e => setDescripcionPaso(e.target.value)} placeholder="Descripción del paso" class="border border-[#bdc3c7] p-4 rounded-lg w-full text-black focus:outline-none focus:ring-2 focus:ring-neutral-900" />
                <button type="button" onClick={agregarPaso} class="bg-green-700 hover:bg-green-950 text-white py-3 px-6 rounded-lg">Agregar</button>
              </div>
              <ol class="list-decimal pl-6">
                <For each={pasos()}>{(p, i) => (
                  <li class="flex justify-between items-center text-gray-700">
                    <span><strong>{p.titulo}:</strong> {p.descripcion}</span>
                    <button type="button" onClick={() => eliminarPaso(i())} class="text-red-600 hover:text-red-800">Eliminar</button>
                  </li>
                )}</For>
              </ol>
            </div>

            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">URL de imagen</label>
              <input value={imagenUrl()} onInput={e => setImagenUrl(e.target.value)} class="border border-[#bdc3c7] rounded-lg p-4 w-full text-black focus:outline-none focus:ring-2 focus:ring-neutral-900" />
            </div>

            <div>
              <label class="block text-lg font-semibold text-[#34495e] mb-2">Recomendaciones</label>
              <textarea value={recomendaciones()} onInput={e => setRecomendaciones(e.target.value)} class="border border-[#bdc3c7] rounded-lg p-4 w-full text-black focus:outline-none focus:ring-2 focus:ring-neutral-900" />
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
                Hacer esta receta pública
              </label>
            </div>


            <div class="text-center">
              <button type="submit" disabled={isSubmitting()} class="bg-green-700 hover:bg-green-950 text-white py-3 px-8 rounded-lg font-semibold transition-all duration-300 disabled:opacity-50">
                {isSubmitting() ? "Guardando..." : "Guardar Cambios"}
              </button>
            </div>
          </form>
        </Show>
      </div>
    </main>
  );
}
