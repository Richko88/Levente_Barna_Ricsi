<script>
export default {
  name: "AdminDashboard",
  props: {
    lessons: { type: Array, required: true }
  },
  emits: ["create", "delete"],
  data() {
    return {
      newLesson: {
        subject: "",
        teacher: "",
        room: "",
        startTime: "",
        endTime: "",
        capacity: 20
      }
    };
  },
  computed: {
    lessonCount() {
      return this.lessons.length;
    },
    totalPlaces() {
      return this.lessons.reduce((sum, lesson) => sum + Number(lesson.capacity), 0);
    }
  },
  methods: {
    createLesson() {
      const lessonToAdd = {
        subject: this.newLesson.subject.trim(),
        teacher: this.newLesson.teacher.trim(),
        room: this.newLesson.room.trim(),
        startTime: this.newLesson.startTime,
        endTime: this.newLesson.endTime,
        capacity: Number(this.newLesson.capacity)
      };

      if (!lessonToAdd.subject || !lessonToAdd.teacher || !lessonToAdd.room) {
        alert("Kérlek, tölts ki minden mezőt!");
        return;
      }

      if (new Date(lessonToAdd.startTime) >= new Date(lessonToAdd.endTime)) {
        alert("A befejezés időpontja legyen később, mint a kezdés!");
        return;
      }

      this.$emit("create", lessonToAdd);
      this.newLesson = {
        subject: "",
        teacher: "",
        room: "",
        startTime: "",
        endTime: "",
        capacity: 20
      };
    },
    formatDate(value) {
      return new Date(value).toLocaleString("hu-HU");
    }
  }
};
</script>

<template>
  <section>
    <div class="mb-5 grid gap-3 sm:grid-cols-3">
      <div class="rounded-2xl bg-white p-5 shadow-sm">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-400">Meghirdetett órák</div>
        <div class="mt-2 text-3xl font-black text-slate-900">{{ lessonCount }}</div>
      </div>
      <div class="rounded-2xl bg-white p-5 shadow-sm">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-400">Összes férőhely</div>
        <div class="mt-2 text-3xl font-black text-slate-900">{{ totalPlaces }}</div>
      </div>
      <div class="rounded-2xl bg-white p-5 shadow-sm">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-400">Kezelési jogosultság</div>
        <div class="mt-2 text-lg font-black text-emerald-700">Adminisztrátor</div>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,.85fr)]">
      <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 class="text-xl font-black text-slate-900">Új óra létrehozása</h2>
        <p class="mt-1 text-sm text-slate-500">A backend ellenőrzi a teremütközést mentés előtt.</p>

        <form @submit.prevent="createLesson" class="mt-5 space-y-4">
          <div>
            <label class="form-label">Tantárgy neve</label>
            <input v-model="newLesson.subject" class="form-input" required placeholder="Például Matematika">
          </div>
          <div>
            <label class="form-label">Tanár neve</label>
            <input v-model="newLesson.teacher" class="form-input" required placeholder="Például Kovács Péter">
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="form-label">Terem</label>
              <input v-model="newLesson.room" class="form-input" required placeholder="A1">
            </div>
            <div>
              <label class="form-label">Maximális létszám</label>
              <input v-model.number="newLesson.capacity" type="number" min="1" class="form-input" required>
            </div>
          </div>
          <div>
            <label class="form-label">Kezdés időpontja</label>
            <input v-model="newLesson.startTime" type="datetime-local" class="form-input" required>
          </div>
          <div>
            <label class="form-label">Befejezés időpontja</label>
            <input v-model="newLesson.endTime" type="datetime-local" class="form-input" required>
          </div>
          <button class="btn-primary w-full">Óra meghirdetése</button>
        </form>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 class="text-xl font-black text-slate-900">Meghirdetett órák</h2>
        <div v-if="lessons.length === 0" class="mt-4 text-sm text-slate-500">Még nincs meghirdetett óra.</div>
        <div class="mt-4 space-y-3">
          <article v-for="lesson in lessons" :key="lesson.id" class="rounded-xl bg-slate-50 p-4">
            <div class="font-extrabold text-slate-900">{{ lesson.subject }}</div>
            <div class="mt-1 text-xs leading-5 text-slate-500">{{ lesson.teacher }} · {{ lesson.room }} terem</div>
            <div class="text-xs text-slate-500">{{ formatDate(lesson.startTime) }}</div>
            <div class="mt-3 flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-indigo-700">{{ lesson.booked }} / {{ lesson.capacity }} fő</span>
              <button @click="$emit('delete', lesson.id)" class="btn-danger">Törlés</button>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
