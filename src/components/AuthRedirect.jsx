// src/components/AuthRedirect.jsx
import { onMount } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { supabase } from "~/lib/supabase";

export default function AuthRedirect() {
  const navigate = useNavigate();

  onMount(async () => {
    // Intenta recuperar sesión si viene del hash URL
    const hash = window.location.hash;
    if (hash) {
      const { error } = await supabase.auth.exchangeCodeForSession(hash);
      if (error) console.error("Error al intercambiar sesión:", error.message);
    }

    // Verifica si el usuario tiene username
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .single();

      if (!profile || !profile.username) {
        navigate("/setUsername");
      }
    }
  });

  return null;
}
