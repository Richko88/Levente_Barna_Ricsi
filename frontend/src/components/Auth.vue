
<script>
export default {
  name: "Auth",
  emits: ["authenticated", "notify"],
  data() {
    return {
      mode: "login",
      form: { name: "", email: "", password: "" },
      loading: false
    };
  },
  methods: {
    async submitForm() {
      this.loading = true;
      try {
        const endpoint = this.mode === "login" ? "/api/auth/login" : "/api/auth/register";
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(this.form)
        });
        const result = await response.json();

        if (!response.ok) throw new Error(result.message || "Sikertelen művelet.");

        this.$emit("authenticated", result);
      } catch (error) {
        this.$emit("notify", error.message, "error");
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<template>
  <section class="mx-auto mt-8 max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
    <div class="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Nyílt nap regisztráció</div>
    <h2 class="mt-2 text-3xl font-black text-slate-900">{{ mode === "login" ? "Bejelentkezés" : "Fiók létrehozása" }}</h2>
    <p class="mt-2 text-sm leading-6 text-slate-500">Lépj be, vagy hozz létre egy látogatói fiókot az órák lefoglalásához.</p>

    <form @submit.prevent="submitForm" class="mt-6 space-y-4">
      <div v-if="mode === 'register'">
        <label class="form-label">Teljes név</label>
        <input v-model="form.name" class="form-input" required placeholder="Például Kiss Anna">
      </div>
      <div>
        <label class="form-label">E-mail cím</label>
        <input v-model="form.email" type="email" class="form-input" required placeholder="nev@email.hu">
      </div>
      <div>
        <label class="form-label">Jelszó</label>
        <input v-model="form.password" type="password" minlength="6" class="form-input" required placeholder="Legalább 6 karakter">
      </div>
      <button class="btn-primary w-full" :disabled="loading">
        {{ loading ? "Kérlek várj..." : (mode === "login" ? "Bejelentkezés" : "Regisztráció") }}
      </button>
    </form>

    <p class="mt-5 text-center text-sm text-slate-500">
      {{ mode === "login" ? "Még nincs fiókod?" : "Már van fiókod?" }}
      <button class="font-extrabold text-indigo-700 hover:underline" @click="mode = mode === 'login' ? 'register' : 'login'">
        {{ mode === "login" ? "Regisztráció" : "Bejelentkezés" }}
      </button>
    </p>
  </section>
</template>