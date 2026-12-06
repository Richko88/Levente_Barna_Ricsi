<script>
export default {
  name: "LessonList",
  props: {
    lessons: { type: Array, required: true },
    isAdmin: { type: Boolean, default: false },
    isRegistered: { type: Function, required: true }
  },
  emits: ["register", "delete"],
  methods: {
    formatDate(value) {
      return new Date(value).toLocaleString("hu-HU", {
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit"
      });
    }
  }
};
</script>

<template>
  <section>
    <div class="mb-4 flex items-center justify-between gap-3">
      <h2 class="text-xl font-black text-slate-900">Meghirdetett nyílt órák</h2>
      <span class="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">{{ lessons.length }} óra</span>
    </div>

    <div v-if="lessons.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
      Jelenleg nincs meghirdetett óra.
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <article v-for="lesson in lessons" :key="lesson.id" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div class="flex items-start justify-between gap-3">
          <div>
            <span class="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-black uppercase tracking-wide text-indigo-700">{{ lesson.room }} terem</span>
            <h3 class="mt-3 text-xl font-black text-slate-900">{{ lesson.subject }}</h3>
            <p class="mt-1 text-sm text-slate-500">Tanár: {{ lesson.teacher }}</p>
          </div>
          <div class="text-2xl">📘</div>
        </div>

        <div class="mt-5 space-y-2 text-sm text-slate-600">
          <p>🗓 Kezdés: <strong>{{ formatDate(lesson.startTime) }}</strong></p>
          <p>🏁 Befejezés: {{ formatDate(lesson.endTime) }}</p>
          <p>👥 Szabad hely: <strong>{{ lesson.freePlaces }} / {{ lesson.capacity }}</strong></p>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-2">
          <template v-if="!isAdmin">
            <button v-if="isRegistered(lesson.id)" disabled class="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-extrabold text-emerald-700">Már jelentkeztél</button>
            <button v-else-if="lesson.freePlaces > 0" @click="$emit('register', lesson.id)" class="btn-primary flex-1">Jelentkezem az órára</button>
            <span v-else class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-extrabold text-rose-700">Betelt az óra</span>
          </template>
          <button v-if="isAdmin" @click="$emit('delete', lesson.id)" class="btn-danger">Óra törlése</button>
        </div>
      </article>
    </div>
  </section>
</template>
