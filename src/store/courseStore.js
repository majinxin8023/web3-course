import { atom } from "jotai";

// 课程数据结构
export const courseAtom = atom([]);

// 从localStorage加载课程的atom
export const loadCoursesFromStorageAtom = atom(null, (get, set) => {
  try {
    const storedCourses = localStorage.getItem("courses");
    if (storedCourses) {
      const courses = JSON.parse(storedCourses);
      set(courseAtom, courses);
      console.log("📚 从localStorage加载课程:", courses);
    }
  } catch (error) {
    console.error("❌ 从localStorage加载课程失败:", error);
  }
});

// 添加新课程的atom
export const addCourseAtom = atom(null, (get, set, newCourse) => {
  try {
    const currentCourses = get(courseAtom);
    const updatedCourses = [...currentCourses, newCourse];

    // 更新store
    set(courseAtom, updatedCourses);

    // 保存到localStorage
    localStorage.setItem("courses", JSON.stringify(updatedCourses));

    console.log("✅ 课程已添加到store和localStorage:", newCourse);
    console.log("📚 当前所有课程:", updatedCourses);

    return newCourse;
  } catch (error) {
    console.error("❌ 添加课程失败:", error);
    throw error;
  }
});

// 更新课程的atom
export const updateCourseAtom = atom(null, (get, set, courseId, updates) => {
  try {
    const currentCourses = get(courseAtom);
    const updatedCourses = currentCourses.map((course) =>
      course.id === courseId ? { ...course, ...updates } : course
    );

    // 更新store
    set(courseAtom, updatedCourses);

    // 保存到localStorage
    localStorage.setItem("courses", JSON.stringify(updatedCourses));

    console.log("✅ 课程已更新:", courseId, updates);
    return updatedCourses.find((course) => course.id === courseId);
  } catch (error) {
    console.error("❌ 更新课程失败:", error);
    throw error;
  }
});

// 删除课程的atom
export const deleteCourseAtom = atom(null, (get, set, courseId) => {
  try {
    const currentCourses = get(courseAtom);
    const updatedCourses = currentCourses.filter(
      (course) => course.id !== courseId
    );

    // 更新store
    set(courseAtom, updatedCourses);

    // 保存到localStorage
    localStorage.setItem("courses", JSON.stringify(updatedCourses));

    console.log("✅ 课程已删除:", courseId);
    return true;
  } catch (error) {
    console.error("❌ 删除课程失败:", error);
    throw error;
  }
});

// 根据ID获取课程的atom
export const getCourseByIdAtom = atom((get) => (courseId) => {
  const courses = get(courseAtom);
  return courses.find((course) => course.id === courseId);
});

// 根据创建者获取课程的atom
export const getCoursesByCreatorAtom = atom((get) => (creatorAddress) => {
  const courses = get(courseAtom);
  return courses.filter(
    (course) => course.creator.toLowerCase() === creatorAddress.toLowerCase()
  );
});

// 清空所有课程的atom
export const clearAllCoursesAtom = atom(null, (get, set) => {
  set(courseAtom, []);
  localStorage.removeItem("courses");
  console.log("🗑️ 所有课程已清空");
});
