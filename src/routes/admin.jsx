import { createSignal, createResource, Show } from "solid-js";
import { supabase } from "~/lib/supabase";
import { useNavigate } from "@solidjs/router";
import { Eye, EyeOff, Home } from "lucide-solid";

export default function AdminPanel() {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = createSignal(null);
  const [categories, setCategories] = createSignal([]);
  const [categoryName, setCategoryName] = createSignal("");
  const [editingCategory, setEditingCategory] = createSignal(null);
  const [users, setUsers] = createSignal([]);
  const [errorMsg, setErrorMsg] = createSignal("");
  const [successMsg, setSuccessMsg] = createSignal("");
  const [showCategories, setShowCategories] = createSignal(false);

  // Validar admin y cargar datos si aplica
  const [isAdmin] = createResource(async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
      navigate("/");
      return false;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, username, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || profile.role !== "admin") {
      navigate("/");
      return false;
    }

    setUserProfile(profile);
    await fetchCategories();
    await fetchUsers(profile.id);
    return true;
  });
  const handleDeleteUser = async (userId) => {
    const confirm = window.confirm("¿Estás seguro de que quieres eliminar completamente al usuario?");
    if (!confirm) return;

    const { error } = await supabase.rpc("delete_user_completely", { uid: userId });

    if (error) {
      setErrorMsg("Error al eliminar usuario: " + error.message);
    } else {
      setSuccessMsg("Usuario eliminado correctamente.");
      await fetchUsers(userProfile().id);
    }
  };



  const fetchCategories = async () => {
    const { data } = await supabase.from("categorias").select("*");
    setCategories(data || []);
  };

  const fetchUsers = async (currentUserId) => {
    const { data } = await supabase.from("profiles").select("*");
    setUsers((data || []).filter((u) => u.id !== currentUserId));
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!categoryName()) return;

    const { error } = await supabase.from("categorias").insert([{ nombre: categoryName() }]);
    if (!error) {
      setCategoryName("");
      setSuccessMsg("Categoría agregada con éxito");
      await fetchCategories();
    } else {
      setErrorMsg("Hubo un error al agregar la categoría");
    }
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setCategoryName(category.nombre);
    setSuccessMsg("");
  };

  const handleUpdateCategory = async () => {
    if (!categoryName()) return;

    const { error } = await supabase
      .from("categorias")
      .update({ nombre: categoryName() })
      .eq("id", editingCategory().id);

    if (!error) {
      setEditingCategory(null);
      setCategoryName("");
      setSuccessMsg("Categoría actualizada con éxito");
      await fetchCategories();
    } else {
      setErrorMsg("Hubo un error al actualizar la categoría");
    }
  };

  const handleRoleChange = async (userId, isAdmin) => {
    const confirmMsg = isAdmin
      ? "¿Estás seguro de que quieres hacer admin a este usuario?"
      : "¿Estás seguro de que quieres quitar el rol de admin a este usuario?";

    const confirmed = window.confirm(confirmMsg);
    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ role: isAdmin ? "admin" : "user" })
        .eq("id", userId);

      if (error) throw error;

      await fetchUsers(userProfile().id);
      setSuccessMsg("Rol actualizado con éxito.");
    } catch (err) {
      setErrorMsg("Hubo un error al cambiar el rol: " + err.message);
    }
  };


  return (
    <main class="min-h-screen bg-white text-black px-6 py-10">
      <Show when={isAdmin.loading}>
        <p class="text-center text-xl">Cargando...</p>
      </Show>

      <Show when={isAdmin()} fallback={null}>
        <div class="max-w-6xl mx-auto">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <h1 class="text-3xl md:text-4xl font-bold">Panel de Administración</h1>
          <div class="text-lg font-semibold">
            Bienvenido, <span class="font-bold">{userProfile()?.username}</span>
          </div>
          <button
            onClick={() => navigate("/")}
            class="flex items-center gap-2 bg-black text-white px-4 py-2 rounded hover:bg-gray-700 transition w-full md:w-auto"
          >
            <Home size={18} /> Volver al inicio
          </button>
        </div>


          <div class="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Usuarios */}
            <section class="bg-gray-100 p-6 rounded-lg shadow">
              <h2 class="text-2xl font-semibold mb-4">Usuarios Registrados</h2>
              {errorMsg() && <p class="text-red-600 mb-4">{errorMsg()}</p>}
              <ul class="space-y-2 max-h-80 overflow-y-auto">
                {users().map((user) => (
                  <li
                    key={user.id}
                    class="p-2 bg-white border rounded flex justify-between items-center"
                  >
                    <span
                      class="cursor-pointer"
                      onClick={() => navigate(`/perfil/${user.id}`)}
                    >
                      {user.username || "Sin nombre de usuario"}
                    </span>

                    <div class="flex gap-2">
                      <button
                        onClick={() => handleRoleChange(user.id, user.role !== "admin")}
                        class="bg-green-700 text-white px-4 py-1 rounded hover:bg-green-950 transition"
                      >
                        {user.role === "admin" ? "Quitar admin" : "Hacer admin"}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        class="bg-red-600 text-white px-4 py-1 rounded hover:bg-red-800 transition"
                      >
                        Eliminar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>


            </section>

            {/* Categorías */}
            <section class="bg-gray-100 p-6 rounded-lg shadow">
              <div class="flex justify-between items-center mb-4">
                <h2 class="text-2xl font-semibold">Gestión de Categorías</h2>
                <button
                  onClick={() => setShowCategories(!showCategories())}
                  class="flex items-center gap-1 text-black hover:text-gray-800 transition"
                >
                  {showCategories() ? <EyeOff size={18} /> : <Eye size={18} />}
                  {showCategories() ? "Ocultar" : "Ver"}
                </button>
              </div>

              {showCategories() && (
                <>
                  {successMsg() && (
                    <div class="bg-green-100 text-green-800 p-2 mb-4 rounded">
                      {successMsg()}
                    </div>
                  )}
                  {errorMsg() && (
                    <div class="bg-red-100 text-red-800 p-2 mb-4 rounded">
                      {errorMsg()}
                    </div>
                  )}

                  <form onSubmit={handleAddCategory} class="mb-4 flex gap-2">
                    <input
                      type="text"
                      placeholder="Nueva categoría"
                      value={categoryName()}
                      onInput={(e) => setCategoryName(e.target.value)}
                      class="flex-1 p-2 border border-gray-300 rounded"
                    />
                    <button
                      type="submit"
                      class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-500 transition"
                    >
                      Agregar
                    </button>
                  </form>

                  <ul class="space-y-2 max-h-64 overflow-y-auto">
                    {categories().map((cat) => (
                      <li key={cat.id} class="p-2 bg-white border rounded flex justify-between items-center">
                        {editingCategory() && editingCategory().id === cat.id ? (
                          <div class="flex items-center">
                            <input
                              type="text"
                              value={categoryName()}
                              onInput={(e) => setCategoryName(e.target.value)}
                              class="p-2 border border-gray-300 rounded"
                            />
                            <button
                              onClick={handleUpdateCategory}
                              class="ml-2 bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700 transition"
                            >
                              Guardar
                            </button>
                          </div>
                        ) : (
                          <div class="flex items-center">
                            <span>{cat.nombre}</span>
                            <button
                              onClick={() => handleEditCategory(cat)}
                              class="ml-4 bg-yellow-500 text-white px-4 py-1 rounded hover:bg-yellow-600 transition"
                            >
                              Editar
                            </button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          </div>
        </div>
      </Show>
    </main>
  );
}
