import { useParams, useNavigate } from "@solidjs/router";
import { createResource, createSignal, For, createEffect } from "solid-js";
import { supabase } from "~/lib/supabase";
import { A } from "@solidjs/router";

// Obtener los detalles de la receta, comentarios y valoraciones
const fetchRecetaDetalle = async (id) => {
  const { data, error } = await supabase
    .from("recetas")
    .select(`
      *,
      categorias(nombre),
      ingredientes(nombre, cantidad),
      pasos(titulo, descripcion, orden),
      profiles(id, username)  -- Asegúrate de incluir el id aquí
    `)
    .eq("id", id)
    .single();

  return error ? null : data;
};

const fetchComentarios = async (recetaId) => {
  const { data } = await supabase
    .from("comentarios")
    .select("comentario, created_at, user_id, profiles(id, username)")
    .eq("receta_id", recetaId)
    .order("created_at", { ascending: false });
  return data;
};

const fetchValoracionesPorUsuario = async (recetaId) => {
  const { data } = await supabase
    .from("valoraciones")
    .select("user_id, puntuacion")
    .eq("receta_id", recetaId);
  return data;
};


const fetchValoracionPromedio = async (recetaId) => {
  const { data } = await supabase
    .from("valoraciones")
    .select("puntuacion")
    .eq("receta_id", recetaId);
  if (!data || data.length === 0) return 0;
  const suma = data.reduce((acc, val) => acc + val.puntuacion, 0);
  return (suma / data.length).toFixed(1);
};

export default function RecetaDetalle() {
  const params = useParams();
  const [receta] = createResource(() => params.id, fetchRecetaDetalle);
  const [comentarios, { refetch: refetchComentarios }] = createResource(() => params.id, fetchComentarios);
  const [valoracion, { refetch: refetchValoracion }] = createResource(() => params.id, fetchValoracionPromedio);
  const [valoracionesPorUsuario] = createResource(() => params.id, fetchValoracionesPorUsuario);


  const [nuevoComentario, setNuevoComentario] = createSignal("");
  const [puntuacion, setPuntuacion] = createSignal(5);
  const [usuarioActual, setUsuarioActual] = createSignal(null);
  const [publicaReceta, setPublicaReceta] = createSignal(true);
  const [mensajeEmergente, setMensajeEmergente] = createSignal(""); // Para el mensaje emergente
  const navigate = useNavigate();

  // Obtener usuario actual
  supabase.auth.getUser().then(({ data: { user } }) => {
    if (user) setUsuarioActual(user);
  });

  // Establecer si la receta es pública o privada
  createEffect(() => {
    const r = receta();
    if (r && typeof r.public === "boolean") {
      setPublicaReceta(r.public);
    }
  });
  

  const mostrarMensajeEmergente = (mensaje) => {
    setMensajeEmergente(mensaje);
    setTimeout(() => setMensajeEmergente(""), 5000); // Ocultar mensaje después de 3 segundos
  };

  const enviarComentario = async () => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return mostrarMensajeEmergente("Debes iniciar sesión para comentar");

    const { data: comentarioExistente } = await supabase
      .from("comentarios")
      .select("id")
      .eq("receta_id", params.id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (comentarioExistente) {
      mostrarMensajeEmergente("Ya has comentado en esta receta.");
      return;
    }

    const { error } = await supabase.from("comentarios").insert({
      receta_id: params.id,
      user_id: user.id,
      comentario: nuevoComentario(),
    });

    if (error) {
      mostrarMensajeEmergente("Hubo un error al guardar tu comentario.");
      return;
    }

    setNuevoComentario("");
    refetchComentarios();
    mostrarMensajeEmergente("Comentario enviado correctamente.");
  };

  const enviarValoracion = async () => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return mostrarMensajeEmergente("Debes iniciar sesión para valorar");

    await supabase.from("valoraciones")
      .upsert({
        receta_id: params.id,
        user_id: user.id,
        puntuacion: puntuacion(),
      }, { onConflict: ['receta_id', 'user_id'] });
    refetchValoracion();
    mostrarMensajeEmergente("Valoración enviada correctamente.");
  };

  return (
    <main class="min-h-screen bg-white text-black p-6">
      {receta.loading && <p>Cargando receta...</p>}
      {receta() && (
        <div class="max-w-4xl mx-auto">
          <h1 class="text-4xl font-bold mb-1">{receta().titulo}</h1>
          <div class="flex justify-between items-center">
            {receta().created_at && (
              <p class="text-sm text-gray-500 mb-2">
                Publicado el {new Date(receta().created_at).toLocaleDateString("es-MX")}
              </p>
            )}
            {receta().profiles?.username && receta().profiles?.id && (
              <p class="text-sm text-gray-700">
                Por el Chef:{" "}
                <A
                  href={`/chef/${receta().profiles.id}`}
                  class="text-blue-600 hover:underline"
                >
                  <strong>{receta().profiles.username}</strong>
                </A>
              </p>
            )}


          </div>

          <p class="text-gray-600 mb-4">
            Categoría: {receta().categorias?.nombre ?? "Sin categoría"}
          </p>
          <p class="mb-6">{receta().descripcion}</p>

          {receta().imagen_url && (
            <img src={receta().imagen_url} alt={receta().titulo}
              class="w-full max-h-[400px] object-cover rounded-lg shadow mb-6" />
          )}

          {/* Ingredientes */}
          {receta().ingredientes?.length > 0 && (
            <>
              <h2 class="text-2xl font-semibold mt-6 mb-2">Ingredientes</h2>
              <ul class="list-disc pl-5 mb-6">
                <For each={receta().ingredientes}>
                  {(ing) => <li>{ing.nombre} - {ing.cantidad}</li>}
                </For>
              </ul>
            </>
          )}

          {/* Pasos */}
          {receta().pasos?.length > 0 && (
            <>
              <h2 class="text-2xl font-semibold mt-6 mb-2">Pasos</h2>
              <ol class="list-decimal pl-5 space-y-2 mb-8">
                <For each={receta().pasos.sort((a, b) => a.orden - b.orden)}>
                  {(paso) => (
                    <li>
                      <strong>{paso.titulo}:</strong> {paso.descripcion}
                    </li>
                  )}
                </For>
              </ol>
            </>
          )}

          {/* Consejos */}
          {receta().recomendaciones && (
            <div class="mt-10 bg-yellow-50 p-4 rounded-lg shadow-inner border border-yellow-300">
              <h2 class="text-2xl font-semibold mb-2 text-yellow-800">Consejos</h2>
              <p class="text-gray-800 whitespace-pre-line">{receta().recomendaciones}</p>
            </div>
          )}

          {/* Botones solo para el autor */}
          {usuarioActual()?.id === receta().id_usuario && (
            <div class="flex gap-4 mt-8">
              <button
                class="bg-gray-600 hover:bg-black text-white px-4 py-2 rounded"
                onClick={() => navigate(`/receta/editar/${receta().id}`)}
              >
                Modificar receta
              </button>

              <button
                class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                onClick={async () => {
                  const confirmar = confirm("¿Estás seguro de eliminar esta receta?");
                  if (!confirmar) return;
                  const { error } = await supabase.from("recetas").delete().eq("id", receta().id);
                  if (!error) {
                    mostrarMensajeEmergente("Receta eliminada correctamente.");
                    navigate("/");
                  } else {
                    mostrarMensajeEmergente("Hubo un error al eliminar la receta.");
                  }
                }}
              >
                Eliminar receta
              </button>

              {/* Checkbox para marcar receta como pública/privada */}
              <div class="mt-4 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={publicaReceta()}
                  onInput={async (e) => {
                    const nuevaVisibilidad = e.currentTarget.checked;
                    setPublicaReceta(nuevaVisibilidad);

                    const { error } = await supabase
                      .from("recetas")
                      .update({ "public": nuevaVisibilidad })  // Aquí usamos "public" entre comillas
                      .eq("id", receta().id);

                    if (error) {
                      console.error("Error al actualizar la visibilidad", error);
                      mostrarMensajeEmergente("Error al actualizar la visibilidad");
                    } else {
                      mostrarMensajeEmergente(`Receta marcada como ${nuevaVisibilidad ? "pública" : "privada"}`);
                    }
                  }}
                  class="w-4 h-4"
                />
                <label class="text-sm text-gray-700">
                  Pública
                </label>
              </div>
            </div>
          )}

          {/* Valoraciones */}
          <section class="mt-10">
            <h2 class="text-2xl font-semibold mb-2">Valoración</h2>
            <p class="mb-2">Promedio: <strong>{valoracion.loading ? "..." : valoracion()}</strong> ⭐</p>
            <select class="border p-2 rounded" value={puntuacion()} onInput={(e) => setPuntuacion(+e.currentTarget.value)}>
              <For each={[5, 4, 3, 2, 1]}>
                {(val) => <option value={val}>{val} estrella{val > 1 ? "s" : ""}</option>}
              </For>
            </select>
            <button class="ml-2 bg-blue-600 text-white px-4 py-2 rounded" onClick={enviarValoracion}>Enviar valoración</button>
          </section>

          {/* Comentarios */}
          <section class="mt-10">
            <h2 class="text-2xl font-semibold mb-4">Comentarios</h2>
            <textarea
              class="w-full p-3 border rounded mb-2"
              rows="3"
              placeholder="Escribe un comentario..."
              value={nuevoComentario()}
              onInput={(e) => setNuevoComentario(e.currentTarget.value)}
            />
            <button class="bg-green-600 text-white px-4 py-2 rounded" onClick={enviarComentario}>Enviar comentario</button>

            {comentarios() && comentarios().length > 0 && (
              <ul class="mt-6">
                <For each={comentarios()}>
                  {(comentario) => {
                    const puntuacion = valoracionesPorUsuario()
                      ?.find((val) => val.user_id === comentario.user_id)?.puntuacion;

                    return (
                      <li class="mb-4 border-b pb-4">
                        <p>
                          <A
                            href={`/chef/${comentario.profiles.id}`}
                            class="text-blue-600 hover:underline font-semibold"
                          >
                            {comentario.profiles.username}
                          </A>{" "}
                          {puntuacion && (
                            <span class="text-yellow-600">{puntuacion}⭐</span>
                          )}
                        </p>
                        <p>{comentario.comentario}</p>
                        <p class="text-sm text-gray-500">{new Date(comentario.created_at).toLocaleString()}</p>
                      </li>
                    );
                  }}
                </For>

              </ul>
            )}
          </section>
        </div>
      )}

      {/* Ventana emergente */}
      {mensajeEmergente() && (
        <div class="fixed bottom-4 right-4 bg-black text-white px-4 py-2 rounded shadow-lg transition-opacity duration-300 opacity-90 z-50">
          {mensajeEmergente()}
        </div>
      )}
    </main>
  );
}
