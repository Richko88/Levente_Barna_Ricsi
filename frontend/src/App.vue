<script>
import Auth from "./components/Auth.vue";
import LessonList from "./components/LessonList.vue";
import MySchedule from "./components/MySchedule.vue";
import AdminDashboard from "./components/AdminDashboard.vue";

export default {
  name: "App",
  components: { Auth, LessonList, MySchedule, AdminDashboard },
  data() {
    return {
      token: localStorage.getItem("token") || "",
      user: JSON.parse(localStorage.getItem("user") || "null"),
      page: "lessons",
      lessons: [],
      registrations: [],
      message: "",
      messageType: "success",
      loading: false
    };
  },
  computed: {
    isAdmin() {
      return this.user && this.user.role === "admin";
    }
  },
  mounted() {
    if (this.token) this.loadAllData();
  },
  methods: {
    async apiRequest(url, options = {}) {
      const response = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
          ...(options.headers || {})
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Hiba történt a kérés közben.");
      }

      return result;
    },
    showMessage(message, type = "success") {
      this.message = message;
      this.messageType = type;
    },
    async handleAuth(result) {
      this.token = result.token;
      this.user = result.user;
      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));
      this.showMessage(result.message);
      await this.loadAllData();
    },
    async loadAllData() {
      this.loading = true;
      try {
        const lessonResult = await this.apiRequest("/api/lessons");
        this.lessons = lessonResult.lessons;

        if (!this.isAdmin) {
          const registrationResult = await this.apiRequest("/api/registrations/my");
          this.registrations = registrationResult.registrations;
        } else {
          this.registrations = [];
        }
      } catch (error) {
        this.showMessage(error.message, "error");
        if (error.message.includes("be kell jelentkezned") || error.message.includes("lejárt")) {
          this.logout();
        }
      } finally {
        this.loading = false;
      }
    },
    async registerLesson(lessonId) {
      try {
        const result = await this.apiRequest(`/api/registrations/${lessonId}`, { method: "POST" });
        this.showMessage(result.message);
        await this.loadAllData();
      } catch (error) {
        this.showMessage(error.message, "error");
      }
    },
    async cancelRegistration(registrationId) {
      if (!confirm("Biztosan vissza szeretnéd mondani ezt a jelentkezést?")) return;
      try {
        const result = await this.apiRequest(`/api/registrations/${registrationId}`, { method: "DELETE" });
        this.showMessage(result.message);
        await this.loadAllData();
      } catch (error) {
        this.showMessage(error.message, "error");
      }
    },
    async createLesson(lessonData) {
      try {
        const result = await this.apiRequest("/api/lessons", {
          method: "POST",
          body: JSON.stringify(lessonData)
        });
        this.showMessage(result.message);
        this.page = "lessons";
        await this.loadAllData();
      } catch (error) {
        this.showMessage(error.message, "error");
      }
    },
    async deleteLesson(lessonId) {
      if (!confirm("Biztosan törlöd ezt az órát? A hozzá tartozó jelentkezések is törlődnek.")) return;
      try {
        const result = await this.apiRequest(`/api/lessons/${lessonId}`, { method: "DELETE" });
        this.showMessage(result.message);
        await this.loadAllData();
      } catch (error) {
        this.showMessage(error.message, "error");
      }
    },
    isRegistered(lessonId) {
      return this.registrations.some((registration) => registration.lessonId === lessonId);
    },
    logout() {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      this.token = "";
      this.user = null;
      this.lessons = [];
      this.registrations = [];
      this.page = "lessons";
      this.showMessage("Sikeresen kijelentkeztél.");
    }
  }
};
</script>

<template>
  <div class="min-h-screen">
    <header class="bg-[#172554] text-white shadow-lg">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
        <div>
          <div class="text-[10px] font-black uppercase tracking-[.28em] text-indigo-300">Iskolai nyílt nap</div>
          <div class="mt-1 text-2xl font-black tracking-tight">Nyílt<span class="text-indigo-300">Óra</span></div>
        </div>
        <div v-if="user" class="flex items-center gap-3">
          <div class="text-right">
            <div class="text-sm font-bold">{{ user.name }}</div>
            <div class="text-xs text-indigo-200">{{ isAdmin ? "Adminisztrátor" : "Látogató" }}</div>
          </div>
          <button @click="logout" class="rounded-xl border border-indigo-400/50 px-4 py-2 text-sm font-bold hover:bg-white/10">Kilépés</button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-5 py-8 sm:py-10">
      <div v-if="message" class="mb-6 flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm font-bold"
        :class="messageType === 'error' ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200' : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'">
        <span>{{ message }}</span>
        <button @click="message = ''" aria-label="Üzenet bezárása">×</button>
      </div>

      <Auth v-if="!user" @authenticated="handleAuth" @notify="showMessage" />

      <template v-else>
        <section class="mb-8">
          <div class="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Nyílt nap program</div>
          <h1 class="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Ismerd meg leendő iskoládat!</h1>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Böngéssz a meghirdetett tanórák között, és foglald le a helyed néhány kattintással.</p>
        </section>

        <nav class="mb-7 flex flex-wrap gap-2">
          <button @click="page = 'lessons'" class="rounded-xl border px-4 py-2.5 text-sm font-extrabold"
            :class="page === 'lessons' ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-200 bg-white text-slate-600'">
            Meghirdetett órák
          </button>
          <button v-if="!isAdmin" @click="page = 'schedule'" class="rounded-xl border px-4 py-2.5 text-sm font-extrabold"
            :class="page === 'schedule' ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-200 bg-white text-slate-600'">
            Saját menetrendem
          </button>
          <button v-if="isAdmin" @click="page = 'admin'" class="rounded-xl border px-4 py-2.5 text-sm font-extrabold"
            :class="page === 'admin' ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-200 bg-white text-slate-600'">
            Órák kezelése
          </button>
        </nav>

        <LessonList v-if="page === 'lessons'" :lessons="lessons" :is-admin="isAdmin"
          :is-registered="isRegistered" @register="registerLesson" @delete="deleteLesson" />

        <MySchedule v-if="page === 'schedule' && !isAdmin" :registrations="registrations"
          @cancel="cancelRegistration" />

        <AdminDashboard v-if="page === 'admin' && isAdmin" :lessons="lessons"
          @create="createLesson" @delete="deleteLesson" />

        <div v-if="loading" class="mt-5 text-center text-sm text-slate-400">Adatok betöltése...</div>
      </template>
    </main>

    <footer class="mt-12 border-t border-slate-200 bg-white px-5 py-6 text-center text-xs text-slate-400">
      NyíltÓra · Nyílt Nap Óralátogatás Regisztrációs Rendszer
    </footer>
  </div>
</template>