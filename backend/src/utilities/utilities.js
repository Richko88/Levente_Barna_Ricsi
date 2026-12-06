const getUserIndexById = (users, id) => {
  for (let index = 0; index < users.length; index++) {
    if (users[index].id === id) return index;
  }
  return -1;
};

const isValidDateRange = (startTime, endTime) => {
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return false;
  }

  return start < end;
};

const hasRoomConflict = (existingLessons, room, startTime, endTime, ignoredId = null) => {
  const newStart = new Date(startTime);
  const newEnd = new Date(endTime);

  return existingLessons.some((lesson) => {
    if (lesson.room.toLowerCase() !== room.toLowerCase()) return false;
    if (ignoredId !== null && lesson.id === ignoredId) return false;

    const oldStart = new Date(lesson.startTime);
    const oldEnd = new Date(lesson.endTime);

    return oldStart < newEnd && oldEnd > newStart;
  });
};

module.exports = {
  getUserIndexById,
  isValidDateRange,
  hasRoomConflict
};
