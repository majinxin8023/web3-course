import { useEffect } from 'react';
import { useAtom } from 'jotai';
import { loadCoursesFromStorageAtom } from '../store/courseStore';

// 课程数据初始化组件
const CourseInitializer = () => {
  const [, loadCoursesFromStorage] = useAtom(loadCoursesFromStorageAtom);

  useEffect(() => {
    // 应用启动时从localStorage加载课程数据
    console.log('🚀 初始化课程数据...');
    loadCoursesFromStorage();
  }, [loadCoursesFromStorage]);

  // 这个组件不渲染任何内容，只负责初始化
  return null;
};

export default CourseInitializer;
