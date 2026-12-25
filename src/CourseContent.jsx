import { useState } from "react";

import {
  FaArrowRight,
  FaBookOpen,
  FaPlay,
  FaClock,
  FaFilePdf,
  FaClipboardCheck,
  FaLock,
  FaCheckCircle,
  FaKey,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";

import "./CourseContent.css";

function CourseContent({
  course,
  onBack,

  isLessonUnlocked,
  getLessonWatched,
  getHomeworkSubmitted,

  /*
    هل امتحان المحاضرة الأولى
    في تالتة ثانوي تم تسليمه؟
  */
  isThirdLecture1ExamCompleted = false,

  /*
    هل امتحان المحاضرة الثانية
    في تالتة ثانوي تم تسليمه؟
  */
  isThirdLecture2ExamCompleted = false,

  /*
    هل امتحان المحاضرة الثالثة
    في تالتة ثانوي تم تسليمه؟
  */
  isThirdLecture3ExamCompleted = false,

  /*
    هل امتحان المحاضرة الرابعة
    في تالتة ثانوي تم تسليمه؟
  */
  isThirdLecture4ExamCompleted = false,

  /*
    هل امتحان المحاضرة الأولى
    في أولى ثانوي تم تسليمه؟
  */
  isFirstLecture1ExamCompleted = false,

  /*
    هل امتحان المحاضرة الثانية
    في أولى ثانوي تم تسليمه؟
  */
  isFirstLecture2ExamCompleted = false,

  /*
    هل امتحان المحاضرة الرابعة
    في أولى ثانوي تم تسليمه؟
  */
  isFirstLecture4ExamCompleted = false,
  isFirstLecture5ExamCompleted = false,
  isFirstLecture6ExamCompleted = false,
  isFirstLecture7ExamCompleted = false,
  isFirstLecture8ExamCompleted = false,
  isFirstFinalRevisionLecture2ExamCompleted = false,

  /*
    هل امتحان المحاضرة الأولى
    في تانية ثانوي تم تسليمه؟
  */
  isSecondLecture1ExamCompleted = false,

  /*
    هل امتحان المحاضرة الثانية
    في تانية ثانوي تم تسليمه؟
  */
  isSecondLecture2ExamCompleted = false,

  /*
    هل امتحان المحاضرة الثالثة
    في تانية ثانوي تم تسليمه؟
  */
  isSecondLecture3ExamCompleted = false,
  isSecondLecture4ExamCompleted = false,
  isSecondLecture7ExamCompleted = false,
  isSecondLecture8ExamCompleted = false,
  isSecondLecture9ExamCompleted = false,
  isSecondLecture10ExamCompleted = false,
  isSecondLecture11ExamCompleted = false,
  isSecondLecture12ExamCompleted = false,
  isSecondLecture13ExamCompleted = false,
  isSecondComprehensiveExamCompleted = false,

  /*
    هل امتحان المحاضرة الخامسة
    في تالتة ثانوي تم تسليمه؟
  */
  isThirdLecture5ExamCompleted = false,
  isThirdLecture8ExamCompleted = false,
  isThirdLecture9ExamCompleted = false,
  isThirdLecture11ExamCompleted = false,
  isThirdLecture12ExamCompleted = false,
  isThirdLecture13ExamCompleted = false,
  isThirdLecture14ExamCompleted = false,
  isThirdComprehensiveExamCompleted = false,
  isCenterStudent = false,

  lessonActivationCodes,
  onLessonCodeChange,
  onActivateLessonCode,
  activatingLessonId,
  comprehensiveExamCode,
  onComprehensiveExamCodeChange,
  onActivateComprehensiveExamCode,
  activatingComprehensiveExam,
  hasComprehensiveExamCodeAccess = false,
  hasComprehensiveCourseSubscription = false,

  onOpenVideo,
  onOpenPdf,
  onOpenExam,
  onOpenHomework,
  onOpenHomeworkSolution,
}) {
  const [openedLessons, setOpenedLessons] =
    useState({});
  const [comprehensiveExamExpanded, setComprehensiveExamExpanded] =
    useState(false);

  if (!course) {
    return (
      <section className="course-content-page">
        <div className="course-content-empty">
          <h2>
            تعذر تحميل محتوى الكورس
          </h2>

          <button
            type="button"
            onClick={onBack}
          >
            رجوع
          </button>
        </div>
      </section>
    );
  }

  const rawLessons = Array.isArray(course.lessons)
    ? course.lessons
    : [];

  // ضمان وجود المحاضرة السابعة في الكورسين المطلوبين حتى لو بيانات Firebase القديمة لا تحتويها.
  const isThirdLectureSevenCourse = [
    "third-month-2-course",
    "third-term-course",
  ].includes(course.id);

  const hasThirdLectureSeven = rawLessons.some(
    (lesson) =>
      lesson?.id === "lesson-7" ||
      lesson?.courseLectureKey === "third-lecture-7"
  );

  const thirdLectureSeven = {
    id: "lesson-7",
    title: "المحاضرة السابعة - إن وأخواتها، لا النافية للجنس، الضمائر، المحل الإعرابي للجمل",
    description: "",
    youtubeUrl: "https://youtu.be/cXajWWttliI?si=mmN02o2-obGJHBIv",
    videoUrl: "https://youtu.be/cXajWWttliI?si=mmN02o2-obGJHBIv",
    videoTitle: "المحاضرة السابعة - إن وأخواتها، لا النافية للجنس، الضمائر، المحل الإعرابي للجمل",
    exam1: false,
    exam1Key: "",
    exam1Title: "",
    exam2: false,
    exam2Key: "",
    exam2Title: "",
    homeworkEnabled: false,
    homeworkKey: "",
    homeworkTitle: "",
    homeworkSolutionUrl: "",
    solutionVideoUrl: "",
    homeworkSolutionTitle: "",
    requiresPreviousExam: false,
    requiredExamId: "",
    entryExamKey: "",
    entryExamTitle: "",
    courseLectureKey: "third-lecture-7",
  };

  const isSecondLectureFiveSixCourse = [
    "second-month-2-course",
    "second-term-course",
  ].includes(course.id);

  const secondSecondaryFifthLesson = {
    id: "lesson-5",
    title: "المحاضرة الخامسة - شرح نص العلم نور والفقرة القصيرة وحل تدريبات",
    description: "تُفتح لطلاب الأونلاين بعد تسليم الامتحان الشامل. طلاب السنتر يمكنهم فتحها بالتفعيل المعتاد.",
    youtubeUrl: "https://youtu.be/1rK4t7ufdHM?si=Ojk6k_AJvUfPEOoM",
    videoUrl: "https://youtu.be/1rK4t7ufdHM?si=Ojk6k_AJvUfPEOoM",
    videoTitle: "المحاضرة الخامسة - شرح نص العلم نور والفقرة القصيرة وحل تدريبات",
    exam1: true,
    exam1Key: "secondLecture4Exam",
    exam1Title: "امتحان قبل المحاضرة الخامسة",
    exam2: false,
    exam2Key: "",
    exam2Title: "",
    homeworkEnabled: false,
    homeworkKey: "",
    homeworkTitle: "",
    homeworkVideoOnly: false,
    homeworkVideoUrl: "",
    homeworkSolutionUrl: "",
    pdfUrl: "",
    requiresPreviousExam: true,
    requiredExamId: "secondMonthComprehensiveExam",
    courseLectureKey: "second-secondary-lecture-5",
  };

  const secondSecondarySixthLesson = {
    id: "lesson-6",
    title: "المحاضرة السادسة - شرح همزة القطع وألف الوصل والتاء المربوطة والهاء المربوطة وقصة عودة الروح وحل تدريبات",
    description: "تُفتح لطلاب الأونلاين بعد تسليم الامتحان الشامل. طلاب السنتر يمكنهم فتحها بالتفعيل المعتاد.",
    youtubeUrl: "https://youtu.be/FDGOYdAZNqo?si=vwxZcZ_q1SjlY5Jo",
    videoUrl: "https://youtu.be/FDGOYdAZNqo?si=vwxZcZ_q1SjlY5Jo",
    videoTitle: "المحاضرة السادسة - شرح همزة القطع وألف الوصل والتاء المربوطة والهاء المربوطة وقصة عودة الروح وحل تدريبات",
    exam1: false,
    exam1Key: "",
    exam1Title: "",
    exam2: false,
    exam2Key: "",
    exam2Title: "",
    homeworkEnabled: false,
    homeworkKey: "",
    requiresPreviousExam: true,
    requiredExamId: "secondMonthComprehensiveExam",
    courseLectureKey: "second-secondary-lecture-6",
  };


  const secondSecondarySeventhLesson = {
    id: "lesson-7",
    title: "المحاضرة السابعة الوحدة التانية درس التقنية وصناعة الرأي قراءة",
    description: "سلّم امتحان ما قبل المحاضرة السابعة أولًا لفتح فيديو المحاضرة، وبعد مشاهدة 30% يفتح فيديو الواجب.",
    youtubeUrl: "https://youtu.be/FrDVA1VWtDY",
    videoUrl: "https://youtu.be/FrDVA1VWtDY",
    videoTitle: "المحاضرة السابعة الوحدة التانية درس التقنية وصناعة الرأي قراءة",
    exam1: true,
    exam1Key: "secondLecture7Exam",
    exam1Title: "امتحان قبل المحاضرة السابعة",
    homeworkEnabled: true,
    homeworkVideoOnly: true,
    homeworkTitle: "فيديو واجب المحاضرة السابعة",
    homeworkVideoUrl: "https://youtu.be/8j4LD4w9npk",
    requiresPreviousExam: true,
    requiredExamId: "second-lecture-7-exam",
    courseLectureKey: "second-secondary-lecture-7",
  };

  const secondSecondaryEighthLesson = {
    id: "lesson-8",
    title: "المحاضرة الثامنة شرح نص بين الذوق والعقل",
    description: "سلّم امتحان ما قبل المحاضرة الثامنة أولًا لفتح فيديو المحاضرة، وبعد مشاهدة 30% يفتح فيديو الواجب.",
    youtubeUrl: "https://youtu.be/7cjx3yIyOEM?si=1P56l-81EvUEA80m",
    videoUrl: "https://youtu.be/7cjx3yIyOEM?si=1P56l-81EvUEA80m",
    videoTitle: "المحاضرة الثامنة شرح نص بين الذوق والعقل",
    exam1: true,
    exam1Key: "secondLecture8Exam",
    exam1Title: "امتحان قبل المحاضرة الثامنة",
    homeworkEnabled: true,
    homeworkVideoOnly: true,
    homeworkTitle: "واجب بين الذوق والعقل",
    homeworkVideoUrl: "https://youtu.be/U1KHouneduU?si=beIrez25hVEYZYL4",
    requiresPreviousExam: true,
    requiredExamId: "second-lecture-8-exam",
    courseLectureKey: "second-secondary-lecture-8",
  };

  // أضف المحاضرتين احتياطيًا من داخل صفحة المحتوى حتى تظهرا أيضًا
  // إذا كانت بيانات الكورس المحفوظة في Firebase قديمة أو ناقصة.
  const lessonsWithSecondSecondaryVideos = (() => {
    if (!isSecondLectureFiveSixCourse) return rawLessons;
    // إزالة النسخ المكررة القديمة للمحاضرتين حتى تظهر كل واحدة مرة واحدة فقط.
    const result = rawLessons.filter((lesson, index, list) => {
      const isTargetLesson =
        lesson?.id === "lesson-5" ||
        lesson?.id === "lesson-6" ||
        lesson?.id === "lesson-7" ||
        lesson?.id === "lesson-8" ||
        lesson?.courseLectureKey === "second-secondary-lecture-5" ||
        lesson?.courseLectureKey === "second-secondary-lecture-6" ||
        lesson?.courseLectureKey === "second-secondary-lecture-7" ||
        lesson?.courseLectureKey === "second-secondary-lecture-8";
      if (!isTargetLesson) return true;
      const key = lesson?.id === "lesson-5" || lesson?.courseLectureKey === "second-secondary-lecture-5"
        ? "second-secondary-lecture-5"
        : lesson?.id === "lesson-8" || lesson?.courseLectureKey === "second-secondary-lecture-8"
          ? "second-secondary-lecture-8"
          : lesson?.id === "lesson-7" || lesson?.courseLectureKey === "second-secondary-lecture-7"
            ? "second-secondary-lecture-7"
            : "second-secondary-lecture-6";
      return list.findIndex((item) =>
        (item?.id === (key.endsWith("-5") ? "lesson-5" : key.endsWith("-8") ? "lesson-8" : key.endsWith("-7") ? "lesson-7" : "lesson-6")) ||
        item?.courseLectureKey === key
      ) === index;
    });
    const fifthIndex = result.findIndex((lesson) => lesson?.id === "lesson-5" || lesson?.courseLectureKey === "second-secondary-lecture-5");
    if (fifthIndex >= 0) result[fifthIndex] = { ...result[fifthIndex], ...secondSecondaryFifthLesson };
    else result.push(secondSecondaryFifthLesson);
    const sixthIndex = result.findIndex((lesson) => lesson?.id === "lesson-6" || lesson?.courseLectureKey === "second-secondary-lecture-6");
    if (sixthIndex >= 0) result[sixthIndex] = { ...result[sixthIndex], ...secondSecondarySixthLesson };
    else result.push(secondSecondarySixthLesson);
    const seventhIndex = result.findIndex((lesson) => lesson?.id === "lesson-7" || lesson?.courseLectureKey === "second-secondary-lecture-7");
    if (seventhIndex >= 0) result[seventhIndex] = { ...result[seventhIndex], ...secondSecondarySeventhLesson };
    else result.push(secondSecondarySeventhLesson);
    const eighthIndex = result.findIndex((lesson) => lesson?.id === "lesson-8" || lesson?.courseLectureKey === "second-secondary-lecture-8");
    if (eighthIndex >= 0) result[eighthIndex] = { ...result[eighthIndex], ...secondSecondaryEighthLesson };
    else result.push(secondSecondaryEighthLesson);
    return result;
  })();

  const lessonsWithRequiredVideos = isThirdLectureSevenCourse && !hasThirdLectureSeven
    ? [...lessonsWithSecondSecondaryVideos, thirdLectureSeven]
    : lessonsWithSecondSecondaryVideos;

  // المحاضرة السابعة تظل ظاهرة دائمًا، وتأتي مباشرة بعد الامتحان الشامل.
  const lessons = (() => {
    if (!isThirdLectureSevenCourse) return lessonsWithRequiredVideos;
    const seventhIndex = lessonsWithRequiredVideos.findIndex(
      (lesson) => lesson?.id === "lesson-7" || lesson?.courseLectureKey === "third-lecture-7"
    );
    if (seventhIndex < 0) return lessonsWithRequiredVideos;
    const ordered = [...lessonsWithRequiredVideos];
    const [seventhLesson] = ordered.splice(seventhIndex, 1);
    const comprehensiveIndex = ordered.findIndex((lesson) => {
      const id = String(lesson?.id || "").toLowerCase();
      const title = String(lesson?.title || lesson?.name || "").trim();
      return id.includes("comprehensive") || id.includes("shamel") || title.includes("الامتحان الشامل");
    });
    if (comprehensiveIndex >= 0) ordered.splice(comprehensiveIndex + 1, 0, seventhLesson);
    else ordered.push(seventhLesson);

    // الترتيب النهائي: ... السادسة، الامتحان الشامل، السابعة، الثامنة، التاسعة، العاشرة، ثم مراجعة أكتوبر في الآخر.
    const isEighthLessonItem = (lesson) =>
      lesson?.id === "lesson-8" || lesson?.courseLectureKey === "third-lecture-8";
    const isOctoberReviewItem = (lesson) =>
      lesson?.id === "october-review" || lesson?.courseLectureKey === "third-october-review";

    const isNinthLessonItem = (lesson) =>
      lesson?.id === "lesson-9" || lesson?.courseLectureKey === "third-lecture-9";

    const isTenthLessonItem = (lesson) =>
      lesson?.id === "lesson-10" || lesson?.courseLectureKey === "third-lecture-10";

    const isEleventhLessonItem = (lesson) =>
      lesson?.id === "lesson-11" || lesson?.courseLectureKey === "third-lecture-11";

    const eighthLessonItem = ordered.find(isEighthLessonItem);
    const ninthLessonItem = ordered.find(isNinthLessonItem);
    const tenthLessonItem = ordered.find(isTenthLessonItem);
    const isTwelfthLessonItem = (lesson) =>
      lesson?.id === "lesson-12" || lesson?.courseLectureKey === "third-lecture-12";

    const eleventhLessonItem = ordered.find(isEleventhLessonItem);
    const twelfthLessonItem = ordered.find(isTwelfthLessonItem);
    const isThirteenthLessonItem = (lesson) =>
      lesson?.id === "lesson-13" || lesson?.courseLectureKey === "third-lecture-13";
    const thirteenthLessonItem = ordered.find(isThirteenthLessonItem);
    const isFourteenthLessonItem = (lesson) =>
      lesson?.id === "lesson-14" || lesson?.courseLectureKey === "third-lecture-14";
    const fourteenthLessonItem = ordered.find(isFourteenthLessonItem);
    const isFifteenthLessonItem = (lesson) =>
      lesson?.id === "lesson-15" || lesson?.courseLectureKey === "third-lecture-15";
    const isFifteenthPart2LessonItem = (lesson) =>
      lesson?.id === "lesson-15-part-2" || lesson?.courseLectureKey === "third-lecture-15-part-2";
    const fifteenthLessonItem = ordered.find(isFifteenthLessonItem);
    const fifteenthPart2LessonItem = ordered.find(isFifteenthPart2LessonItem);
    const isFifteenthProseLessonItem = (lesson) =>
      lesson?.id === "lesson-15-prose" || lesson?.courseLectureKey === "third-lecture-15-prose";
    const fifteenthProseLessonItem = ordered.find(isFifteenthProseLessonItem);
    const octoberReviewItem = ordered.find(isOctoberReviewItem);
    const finalOrdered = ordered.filter(
      (lesson) =>
        !isEighthLessonItem(lesson) &&
        !isNinthLessonItem(lesson) &&
        !isTenthLessonItem(lesson) &&
        !isEleventhLessonItem(lesson) &&
        !isTwelfthLessonItem(lesson) &&
        !isThirteenthLessonItem(lesson) &&
        !isFourteenthLessonItem(lesson) &&
        !isFifteenthLessonItem(lesson) &&
        !isFifteenthPart2LessonItem(lesson) &&
        !isFifteenthProseLessonItem(lesson) &&
        !isOctoberReviewItem(lesson)
    );

    if (eighthLessonItem) {
      const seventhPosition = finalOrdered.findIndex(
        (lesson) => lesson?.id === "lesson-7" || lesson?.courseLectureKey === "third-lecture-7"
      );
      finalOrdered.splice(
        seventhPosition >= 0 ? seventhPosition + 1 : finalOrdered.length,
        0,
        eighthLessonItem
      );
    }

    if (ninthLessonItem) {
      const eighthPosition = finalOrdered.findIndex(isEighthLessonItem);
      const seventhPosition = finalOrdered.findIndex(
        (lesson) => lesson?.id === "lesson-7" || lesson?.courseLectureKey === "third-lecture-7"
      );
      const ninthPosition =
        eighthPosition >= 0
          ? eighthPosition + 1
          : seventhPosition >= 0
            ? seventhPosition + 1
            : finalOrdered.length;
      finalOrdered.splice(ninthPosition, 0, ninthLessonItem);
    }

    if (tenthLessonItem) {
      const ninthPosition = finalOrdered.findIndex(isNinthLessonItem);
      const eighthPosition = finalOrdered.findIndex(isEighthLessonItem);
      const seventhPosition = finalOrdered.findIndex(
        (lesson) => lesson?.id === "lesson-7" || lesson?.courseLectureKey === "third-lecture-7"
      );
      const tenthPosition =
        ninthPosition >= 0
          ? ninthPosition + 1
          : eighthPosition >= 0
            ? eighthPosition + 1
            : seventhPosition >= 0
              ? seventhPosition + 1
              : finalOrdered.length;
      finalOrdered.splice(tenthPosition, 0, tenthLessonItem);
    }

    if (eleventhLessonItem) {
      const tenthPos = finalOrdered.findIndex(isTenthLessonItem);
      const ninthPos = finalOrdered.findIndex(isNinthLessonItem);
      const eighthPos = finalOrdered.findIndex(isEighthLessonItem);
      const seventhPos = finalOrdered.findIndex(
        (lesson) => lesson?.id === "lesson-7" || lesson?.courseLectureKey === "third-lecture-7"
      );
      const eleventhPos =
        tenthPos >= 0
          ? tenthPos + 1
          : ninthPos >= 0
            ? ninthPos + 1
            : eighthPos >= 0
              ? eighthPos + 1
              : seventhPos >= 0
                ? seventhPos + 1
                : finalOrdered.length;
      finalOrdered.splice(eleventhPos, 0, eleventhLessonItem);
    }

    if (twelfthLessonItem) {
      const eleventhIdx = finalOrdered.findIndex(isEleventhLessonItem);
      const tenthIdx = finalOrdered.findIndex(isTenthLessonItem);
      const ninthIdx = finalOrdered.findIndex(isNinthLessonItem);
      const eighthIdx = finalOrdered.findIndex(isEighthLessonItem);
      const twelfthPos =
        eleventhIdx >= 0
          ? eleventhIdx + 1
          : tenthIdx >= 0
            ? tenthIdx + 1
            : ninthIdx >= 0
              ? ninthIdx + 1
              : eighthIdx >= 0
                ? eighthIdx + 1
                : finalOrdered.length;
      finalOrdered.splice(twelfthPos, 0, twelfthLessonItem);
    }

    if (thirteenthLessonItem) {
      const twelfthIdx2 = finalOrdered.findIndex(isTwelfthLessonItem);
      const eleventhIdx2 = finalOrdered.findIndex(isEleventhLessonItem);
      const tenthIdx2 = finalOrdered.findIndex(isTenthLessonItem);
      const thirteenthPos =
        twelfthIdx2 >= 0
          ? twelfthIdx2 + 1
          : eleventhIdx2 >= 0
            ? eleventhIdx2 + 1
            : tenthIdx2 >= 0
              ? tenthIdx2 + 1
              : finalOrdered.length;
      finalOrdered.splice(thirteenthPos, 0, thirteenthLessonItem);
    }

    if (fourteenthLessonItem) {
      const thirteenthIdx2 = finalOrdered.findIndex(isThirteenthLessonItem);
      const twelfthIdx3 = finalOrdered.findIndex(isTwelfthLessonItem);
      const fourteenthPos =
        thirteenthIdx2 >= 0
          ? thirteenthIdx2 + 1
          : twelfthIdx3 >= 0
            ? twelfthIdx3 + 1
            : finalOrdered.length;
      finalOrdered.splice(fourteenthPos, 0, fourteenthLessonItem);
    }

    if (fifteenthLessonItem) {
      const fourteenthIdx3 = finalOrdered.findIndex(isFourteenthLessonItem);
      const thirteenthIdx3 = finalOrdered.findIndex(isThirteenthLessonItem);
      const fifteenthPos =
        fourteenthIdx3 >= 0
          ? fourteenthIdx3 + 1
          : thirteenthIdx3 >= 0
            ? thirteenthIdx3 + 1
            : finalOrdered.length;
      finalOrdered.splice(fifteenthPos, 0, fifteenthLessonItem);
    }

    if (fifteenthPart2LessonItem) {
      const fifteenthIdx2 = finalOrdered.findIndex(isFifteenthLessonItem);
      const fourteenthIdx4 = finalOrdered.findIndex(isFourteenthLessonItem);
      const fifteenthPart2Pos =
        fifteenthIdx2 >= 0
          ? fifteenthIdx2 + 1
          : fourteenthIdx4 >= 0
            ? fourteenthIdx4 + 1
            : finalOrdered.length;
      finalOrdered.splice(fifteenthPart2Pos, 0, fifteenthPart2LessonItem);
    }

    if (fifteenthProseLessonItem) {
      const fifteenthPart2Idx = finalOrdered.findIndex(isFifteenthPart2LessonItem);
      const fifteenthIdx3 = finalOrdered.findIndex(isFifteenthLessonItem);
      const fifteenthProsePos =
        fifteenthPart2Idx >= 0
          ? fifteenthPart2Idx + 1
          : fifteenthIdx3 >= 0
            ? fifteenthIdx3 + 1
            : finalOrdered.length;
      finalOrdered.splice(fifteenthProsePos, 0, fifteenthProseLessonItem);
    }

    if (octoberReviewItem) finalOrdered.push(octoberReviewItem);

    return finalOrdered;
  })();

  /*
    =====================================
    كورسات أولى ثانوي الجديدة
    =====================================
  */

  const isFirstSecondaryCourse =
    course.id ===
      "first-month-course" ||
    course.id ===
      "first-month-2-course" ||
    course.id ===
      "first-term-course";

  /*
    =====================================
    كورسات تانية ثانوي الجديدة
    =====================================
  */

  const isSecondSecondaryCourse =
    course.id ===
      "second-month-course" ||
    course.id ===
      "second-month-2-course" ||
    course.id ===
      "second-term-course";

  /*
    =====================================
    كورسات تالتة ثانوي الجديدة
    =====================================
  */

  const isThirdSecondaryCourse =
    course.id ===
      "third-month-course" ||
    course.id ===
      "third-month-2-course" ||
    course.id ===
      "third-term-course";

  /*
    المحاضرة الأولى
    امتحانها يظهر قبل المحاضرة الثانية
  */

  const firstLesson =
    lessons[0] || null;

  /*
    المحاضرة الثانية
    امتحانها يظهر قبل المحاضرة الثالثة
  */

  const secondLesson =
    lessons[1] || null;

  /*
    المحاضرة الثالثة
    امتحانها يظهر قبل المحاضرة الرابعة
  */

  const thirdLesson =
    lessons.find(
      (lesson) =>
        lesson?.id === "lesson-3"
    ) || null;

  const fourthLesson =
    lessons.find(
      (lesson) =>
        lesson?.id === "lesson-4"
    ) || null;

  function hasValue(value) {
    return (
      typeof value === "string" &&
      value.trim() !== ""
    );
  }

  function toggleLesson(lessonId) {
    setOpenedLessons(
      (previous) => ({
        ...previous,

        [lessonId]:
          !previous[lessonId],
      })
    );
  }

  function renderComprehensiveExamCard() {
    return (
      <div className="course-comprehensive-exam-wrap" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className="course-comprehensive-exam-card"
          onClick={() => setComprehensiveExamExpanded((previous) => !previous)}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 14,
            textAlign: "right", padding: "18px 20px", borderRadius: 18,
            border: "1px solid rgba(255, 255, 255, 0.28)",
            background: "linear-gradient(115deg, rgba(255,255,255,.07), rgba(255,255,255,.025))",
            color: "inherit", cursor: "pointer", font: "inherit",
            boxShadow: "0 8px 24px rgba(0,0,0,.12)",
            transition: "transform .18s ease, border-color .18s ease, background .18s ease",
          }}
        >
          <span aria-hidden="true" style={{
            width: 44, height: 44, flexShrink: 0, display: "grid", placeItems: "center",
            borderRadius: 13, background: "rgba(255, 190, 120, .14)", color: "#f4bd8b", fontSize: 20,
          }}>
            <FaClipboardCheck />
          </span>
          <span style={{ display: "flex", flexDirection: "column", gap: 5, flex: 1, minWidth: 0 }}>
            <span style={{ fontWeight: 750, fontSize: "1.04rem" }}>الامتحان الشامل</span>
            <span style={{ opacity: .72, fontSize: ".84rem" }}>اختبر مستواك في محتوى الكورس بالكامل</span>
          </span>
          <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 5, flexShrink: 0 }}>
            <span style={{ fontSize: ".8rem", color: "#f4bd8b", fontWeight: 700 }}>180 دقيقة</span>
            <span style={{ fontSize: ".76rem", opacity: .72 }}>محاولة واحدة</span>
          </span>
        </button>
        {comprehensiveExamExpanded && (
          <div style={{
            marginTop: 12, padding: 14, borderRadius: 14,
            background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.14)",
          }}>
            {!hasComprehensiveCourseSubscription && !hasComprehensiveExamCodeAccess && (
              <div style={{
                maxWidth: 360, padding: 14, borderRadius: 14, background: "#f8f3ed",
                border: "1px solid #eadbcd", display: "flex", flexDirection: "column", gap: 10,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, color: "#6f4930", fontWeight: "bold" }}>
                  <FaKey /> تفعيل الامتحان الشامل بالكود
                </div>
                <input
                  type="text" value={comprehensiveExamCode || ""}
                  onChange={(event) => onComprehensiveExamCodeChange?.(event.target.value)}
                  placeholder="اكتب كود الحصة" autoComplete="off" maxLength={20}
                  style={{
                    width: "100%", minHeight: 44, padding: "9px 12px", boxSizing: "border-box",
                    border: "1px solid #d7c2ae", borderRadius: 10, background: "#fff", color: "#31271f",
                    WebkitTextFillColor: "#31271f", caretColor: "#31271f", fontSize: 14,
                    fontWeight: 700, textAlign: "center", direction: "ltr",
                  }}
                />
                <button
                  type="button" disabled={activatingComprehensiveExam}
                  onClick={onActivateComprehensiveExamCode}
                  style={{
                    width: "100%", minHeight: 44, border: 0, borderRadius: 10, background: "#6f4930",
                    color: "#fff", font: "inherit", fontWeight: 700,
                    cursor: activatingComprehensiveExam ? "wait" : "pointer",
                  }}
                >
                  <FaKey /> {activatingComprehensiveExam ? "جاري التفعيل..." : "تفعيل الامتحان بالكود"}
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => onOpenExam?.(
                { id: "comprehensive-exam", title: "الامتحان الشامل" },
                course.id.startsWith("first-")
                  ? "firstMonthComprehensiveExam"
                  : course.id.startsWith("second-") ? "secondMonthComprehensiveExam" : "thirdMonthComprehensiveExam"
              )}
              style={{
                marginTop: 12, minHeight: 44, padding: "10px 16px", borderRadius: 10,
                border: "1px solid rgba(255,255,255,.2)", background: "rgba(255,255,255,.08)",
                color: "inherit", cursor: "pointer", font: "inherit", fontWeight: 700,
              }}
            >
              دخول الامتحان الشامل
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="course-content-page">
      {/* =========================
          زر الرجوع
      ========================= */}

      <button
        type="button"
        className="course-content-back-btn"
        onClick={onBack}
      >
        <FaArrowRight />

        الرجوع إلى جميع الكورسات
      </button>

      {/* =========================
          بيانات الكورس
      ========================= */}

      <div className="course-content-header">
        <FaBookOpen />

        <div>
          <span>
            {course.grade ||
              "المرحلة الثانوية"}
          </span>

          <h1>
            {course.title ||
              "كورس اللغة العربية"}
          </h1>

          <p>
            {course.description ||
              "محتوى الكورس والمحاضرات."}
          </p>
        </div>
      </div>


      {/* =========================
          لا توجد محاضرات
      ========================= */}

      {lessons.length === 0 ? (
        <div className="course-content-empty">
          <h2>
            لا توجد محاضرات مضافة حاليًا
          </h2>

          <p>
            سيتم إضافة المحتوى قريبًا.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
          }}
        >
          {lessons.map(
            (
              lesson,
              lessonIndex
            ) => {
              const lessonId =
                lesson.id ||
                `lesson-${
                  lessonIndex + 1
                }`;

              const lessonNumber =
                lessonIndex + 1;

              /*
                هل المحاضرة متفعلة؟
              */

              const isThirdSeventhLesson =
                ["third-month-2-course", "third-term-course"].includes(course?.id) &&
                (lesson?.id === "lesson-7" || lesson?.courseLectureKey === "third-lecture-7");

              const isSecondLectureFiveSixCourse =
                ["second-month-2-course", "second-term-course"].includes(course?.id);
              const isSecondLectureFiveOrSix =
                isSecondLectureFiveSixCourse &&
                (lesson?.id === "lesson-5" || lesson?.id === "lesson-6" ||
                  lesson?.courseLectureKey === "second-secondary-lecture-5" ||
                  lesson?.courseLectureKey === "second-secondary-lecture-6");

              const unlocked =
                (!isThirdSeventhLesson || isCenterStudent || isThirdComprehensiveExamCompleted) &&
                (hasComprehensiveCourseSubscription ||
                  (typeof isLessonUnlocked === "function"
                    ? isLessonUnlocked(lesson)
                    : true));

              /*
                هل الطالب شاهد 30%؟
              */

              const watched =
                typeof getLessonWatched ===
                "function"
                  ? getLessonWatched(
                      lesson
                    )
                  : false;

              /*
                هل الواجب اتسلم؟
              */

              const homeworkSubmitted =
                typeof getHomeworkSubmitted ===
                "function"
                  ? getHomeworkSubmitted(
                      lesson
                    )
                  : false;

              const opened =
                openedLessons[
                  lessonId
                ] === true;

              /*
                =====================================
                المحاضرة الثانية لأولى ثانوي
                =====================================
              */

              const isFirstSecondLesson =
                isFirstSecondaryCourse &&
                lessonIndex === 1 &&
                course.id !== "first-month-2-course";

              const isFirstThirdLesson =
                isFirstSecondaryCourse &&
                lesson.id === "lesson-3";

              const isFirstFourthLesson =
                isFirstSecondaryCourse &&
                (lesson.id === "lesson-4" || lesson.courseLectureKey === "first-secondary-lecture-4");

              const isFirstFifthLesson =
                isFirstSecondaryCourse &&
                (lesson.id === "lesson-5" || lesson.courseLectureKey === "first-secondary-lecture-5");

              const isFirstSixthLesson =
                (course.id === "first-month-2-course" || course.id === "first-term-course") &&
                (lesson.id === "lesson-6" || lesson.courseLectureKey === "first-secondary-lecture-6");

              const isFirstSeventhLesson =
                (course.id === "first-month-2-course" || course.id === "first-term-course") &&
                (lesson.id === "lesson-7" || lesson.courseLectureKey === "first-secondary-lecture-7");

              const isFirstFinalRevisionLecture2 =
                ["first-final-revision-course", "first-term-course"].includes(course?.id) &&
                (lesson.id === "final-revision-lecture-2" || lesson.courseLectureKey === "first-final-revision-lecture-2");

              const isFirstEighthLesson =
                (course.id === "first-month-2-course" || course.id === "first-term-course") &&
                (lesson.id === "lesson-8" || lesson.courseLectureKey === "first-secondary-lecture-8");

              /*
                =====================================
                المحاضرة الثانية لتانية ثانوي
                =====================================
              */

              const isSecondSecondLesson =
                isSecondSecondaryCourse &&
                lessonIndex === 1;

              const isSecondThirdLessonForExam =
                isSecondSecondaryCourse &&
                lesson.id === "lesson-3";

              const isSecondFourthLesson =
                isSecondSecondaryCourse &&
                lesson.id === "lesson-4";

              const isSecondFifthLesson =
                ["second-month-2-course", "second-term-course"].includes(course.id) &&
                (lesson.id === "lesson-5" || lesson.courseLectureKey === "second-secondary-lecture-5");

              const isSecondSixthLesson =
                ["second-month-2-course", "second-term-course"].includes(course.id) &&
                (lesson.id === "lesson-6" || lesson.courseLectureKey === "second-secondary-lecture-6");

              const isSecondSeventhLesson =
                ["second-month-2-course", "second-term-course"].includes(course.id) &&
                (lesson.id === "lesson-7" || lesson.courseLectureKey === "second-secondary-lecture-7");

              const isSecondEighthLesson =
                ["second-month-2-course", "second-term-course"].includes(course.id) &&
                (lesson.id === "lesson-8" || lesson.courseLectureKey === "second-secondary-lecture-8");

              const isSecondNinthLesson =
                ["second-month-3-course", "second-term-course"].includes(course.id) &&
                (lesson.id === "lesson-9" || lesson.courseLectureKey === "second-secondary-lecture-9");

              const isSecondTenthLesson =
                ["second-month-3-course", "second-term-course"].includes(course.id) &&
                (lesson.id === "lesson-10" || lesson.courseLectureKey === "second-secondary-lecture-10");

              const isSecondThirteenthLesson =
                ["second-month-4-course", "second-term-course"].includes(course.id) &&
                (lesson.id === "lesson-13" || lesson.courseLectureKey === "second-secondary-lecture-13");

              const isSecondTwelfthLesson =
                ["second-month-3-course", "second-term-course"].includes(course.id) &&
                (lesson.id === "lesson-12" || lesson.courseLectureKey === "second-secondary-lecture-12");

              const isSecondEleventhLesson =
                ["second-month-3-course", "second-term-course"].includes(course.id) &&
                (lesson.id === "lesson-11" || lesson.courseLectureKey === "second-secondary-lecture-11");

              /*
                =====================================
                المحاضرة الثانية لتالتة
                =====================================
              */

              const isSecondThirdLesson =
                isSecondSecondaryCourse &&
                lesson.id ===
                  "lesson-3";

              const isThirdSecondLesson =
                isThirdSecondaryCourse &&
                lesson.id ===
                  "lesson-2";

              /*
                =====================================
                المحاضرة الثالثة لتالتة
                =====================================
              */

              const isThirdThirdLesson =
                isThirdSecondaryCourse &&
                lesson.id ===
                  "lesson-3";

              /*
                =====================================
                المحاضرة الرابعة لتالتة
                =====================================
              */

              const isThirdFourthLesson =
                isThirdSecondaryCourse &&
                lesson.id ===
                  "lesson-4";

              const isThirdFifthLesson =
                isThirdSecondaryCourse &&
                lesson.id ===
                  "lesson-5";

              const isThirdSixthLesson =
                isThirdSecondaryCourse &&
                lesson.id === "lesson-6";

              const isThirdEighthLesson =
                ["third-month-2-course", "third-term-course"].includes(course?.id) &&
                (lesson.id === "lesson-8" || lesson.courseLectureKey === "third-lecture-8");

              const isThirdNinthLesson =
                ["third-month-3-course", "third-term-course"].includes(course?.id) &&
                (lesson.id === "lesson-9" || lesson.courseLectureKey === "third-lecture-9");

              const isThirdTenthLesson =
                ["third-month-3-course", "third-term-course"].includes(course?.id) &&
                (lesson.id === "lesson-10" || lesson.courseLectureKey === "third-lecture-10");

              const isThirdEleventhLesson =
                ["third-month-3-course", "third-term-course"].includes(course?.id) &&
                (lesson.id === "lesson-11" || lesson.courseLectureKey === "third-lecture-11");

              const isThirdTwelfthLesson =
                ["third-month-3-course", "third-term-course"].includes(course?.id) &&
                (lesson.id === "lesson-12" || lesson.courseLectureKey === "third-lecture-12");

              const isThirdFourteenthLesson =
                ["third-month-4-course", "third-term-course"].includes(course?.id) &&
                (lesson.id === "lesson-14" || lesson.courseLectureKey === "third-lecture-14");

              const isThirdThirteenthLesson =
                ["third-month-3-course", "third-month-4-course", "third-term-course"].includes(course?.id) &&
                (lesson.id === "lesson-13" || lesson.courseLectureKey === "third-lecture-13");

              // مراجعة أكتوبر تفتح مباشرة بدون امتحانات أو واجبات سابقة.
              const isOctoberReviewLesson =
                lesson?.id === "october-review" ||
                lesson?.courseLectureKey === "third-october-review";

              // مراجعة أكتوبر لأولى ثانوي: فيديو فقط بدون امتحان أو واجب سابق.
              const isFirstOctoberReviewLesson =
                lesson?.id === "first-october-review" ||
                lesson?.courseLectureKey === "first-october-review";

              /*
                =====================================
                فتح فيديو المحاضرة
                =====================================
              */

              const canOpenVideo =
                isOctoberReviewLesson ||
                isFirstOctoberReviewLesson ||
                (
                  unlocked &&
                  (
                  (
                    !isFirstSecondLesson &&
                    !isFirstThirdLesson &&
                    !isFirstFourthLesson &&
                    !isFirstFifthLesson &&
                    !isFirstSixthLesson &&
                    !isFirstSeventhLesson &&
                    !isFirstEighthLesson &&
                    !isFirstFinalRevisionLecture2 &&
                    !isSecondSecondLesson &&
                    !isSecondThirdLessonForExam &&
                    !isSecondFourthLesson &&
                    !isSecondFifthLesson &&
                    !isSecondSixthLesson &&
                    !isSecondSeventhLesson &&
                    !isSecondEighthLesson &&
                    !isSecondNinthLesson &&
                    !isSecondTenthLesson &&
                    !isSecondEleventhLesson &&
                    !isSecondTwelfthLesson &&
                    !isSecondThirteenthLesson &&
                    !isThirdSecondLesson &&
                    !isThirdThirdLesson &&
                    !isThirdFourthLesson &&
                    !isThirdFifthLesson &&
                    !isThirdSixthLesson &&
                    !isThirdEighthLesson &&
                    !isThirdNinthLesson &&
                    !isThirdEleventhLesson &&
                    !isThirdTwelfthLesson &&
                    !isThirdThirteenthLesson &&
                    !isThirdFourteenthLesson
                  ) ||
                  (
                    isFirstSecondLesson &&
                    isFirstLecture1ExamCompleted
                  ) ||
                  (
                    isFirstThirdLesson &&
                    isFirstLecture2ExamCompleted
                  ) ||
                  (
                    isFirstFourthLesson &&
                    isFirstLecture4ExamCompleted
                  ) ||
                  (
                    isFirstFifthLesson &&
                    isFirstLecture5ExamCompleted
                  ) ||
                  (
                    isFirstSixthLesson &&
                    isFirstLecture6ExamCompleted
                  ) ||
                  (
                    isFirstSeventhLesson &&
                    isFirstLecture7ExamCompleted
                  ) ||
                  (
                    isFirstEighthLesson &&
                    isFirstLecture8ExamCompleted
                  ) ||
                  (
                    isFirstFinalRevisionLecture2 &&
                    isFirstFinalRevisionLecture2ExamCompleted
                  ) ||
                  (
                    isSecondSecondLesson &&
                    isSecondLecture1ExamCompleted
                  ) ||
                  (
                    isSecondFourthLesson &&
                    isSecondLecture3ExamCompleted
                  ) ||
                  (
                    isSecondFifthLesson &&
                    (isCenterStudent || isSecondComprehensiveExamCompleted) &&
                    isSecondLecture4ExamCompleted
                  ) ||
                  (
                    isSecondSixthLesson &&
                    (isCenterStudent || isSecondComprehensiveExamCompleted)
                  ) ||
                  (
                    isSecondSeventhLesson &&
                    isSecondLecture7ExamCompleted
                  ) ||
                  (
                    isSecondEighthLesson &&
                    isSecondLecture8ExamCompleted
                  ) ||
                  (
                    isSecondNinthLesson &&
                    isSecondLecture9ExamCompleted
                  ) ||
                  (
                    isSecondTenthLesson &&
                    isSecondLecture10ExamCompleted
                  ) ||
                  (
                    isSecondEleventhLesson &&
                    isSecondLecture11ExamCompleted
                  ) ||
                  (
                    isSecondTwelfthLesson &&
                    isSecondLecture12ExamCompleted
                  ) ||
                  (
                    isSecondThirteenthLesson &&
                    isSecondLecture13ExamCompleted
                  ) ||
                  (
                    isSecondThirdLesson &&
                    isSecondLecture2ExamCompleted
                  ) ||
                  (
                    isThirdSecondLesson &&
                    isThirdLecture1ExamCompleted
                  ) ||
                  (
                    isThirdThirdLesson &&
                    isThirdLecture2ExamCompleted
                  ) ||
                  (
                    isThirdFourthLesson &&
                    isThirdLecture3ExamCompleted
                  ) ||
                  (
                    isThirdFifthLesson &&
                    isThirdLecture4ExamCompleted
                  ) ||
                  (
                    isThirdSixthLesson &&
                    isThirdLecture5ExamCompleted
                  ) ||
                  (
                    isThirdEighthLesson &&
                    isThirdLecture8ExamCompleted
                  ) ||
                  (
                    isThirdNinthLesson &&
                    isThirdLecture9ExamCompleted
                  ) ||
                  (
                    isThirdEleventhLesson &&
                    isThirdLecture11ExamCompleted
                  ) ||
                  (
                    isThirdTwelfthLesson &&
                    isThirdLecture12ExamCompleted
                  ) ||
                  (
                    isThirdThirteenthLesson &&
                    isThirdLecture13ExamCompleted
                  ) ||
                  (
                    isThirdFourteenthLesson &&
                    isThirdLecture14ExamCompleted
                  )
                  )
                );

              /*
                فيديو المحاضرة
              */

              const hasVideo =
                hasValue(
                  lesson.youtubeUrl
                ) ||
                hasValue(
                  lesson.videoUrl
                );

              /*
                PDF
              */

              const hasPdf =
                hasValue(
                  lesson.pdfUrl
                );

              /*
                الواجب
              */

              const hasHomework =
                lesson.homeworkEnabled ===
                  true ||
                hasValue(
                  lesson.homeworkKey
                );

              /*
                =====================================
                فيديو واجب مباشر

                يستخدم في تانية ثانوي
                بعد مشاهدة 30%
                بدون تسليم واجب
                =====================================
              */

              const directHomeworkVideoUrl =
                lesson.homeworkVideoUrl ||
                "";

              const hasDirectHomeworkVideo =
                lesson.homeworkVideoOnly ===
                  true &&
                hasValue(
                  directHomeworkVideoUrl
                );

              /*
                فيديو حل الواجب
              */

              const homeworkSolutionUrl =
                lesson.homeworkSolutionUrl ||
                lesson.solutionVideoUrl ||
                "";

              const hasHomeworkSolution =
                hasValue(
                  homeworkSolutionUrl
                );

              /*
                =====================================
                الكورسات القديمة الخاصة بالبلاغة
                =====================================
              */

              const isOldBalaghaCourse =
                course.id ===
                  "second-course-2" ||
                course.id ===
                  "third-course-2";

              const hasExam1 =
                lesson.exam1 ===
                  true ||
                hasValue(
                  lesson.exam1Key
                ) ||
                isOldBalaghaCourse;

              const hasExam2 =
                lesson.exam2 ===
                  true ||
                hasValue(
                  lesson.exam2Key
                ) ||
                isOldBalaghaCourse;

              /*
                =====================================
                إخفاء الامتحان من المحاضرة الأصلية

                أولى:
                امتحان المحاضرة الأولى يظهر
                قبل المحاضرة الثانية.

                تانية:
                امتحان المحاضرة الأولى يظهر
                قبل المحاضرة الثانية.

                تالتة:
                امتحانات 1 و2 و3 تظهر
                قبل المحاضرات 2 و3 و4.
                =====================================
              */

              const hideExam1InSourceLesson =
                (
                  isFirstSecondaryCourse &&
                  (
                    lessonIndex === 0 ||
                    lesson.id === "lesson-2" ||
                    (course.id === "first-month-2-course" && lesson.id === "lesson-6")
                  )
                ) ||
                (
                  isSecondSecondaryCourse &&
                  (
                    lesson.id === "lesson-1" ||
                    lesson.id === "lesson-2" ||
                    lesson.id === "lesson-3"
                  )
                ) ||
                (
                  isThirdSecondaryCourse &&
                  (
                    lesson.id === "lesson-1" ||
                    lesson.id === "lesson-2" ||
                    lesson.id === "lesson-3" ||
                    lesson.id === "lesson-4" ||
                    lesson.id === "lesson-5" ||
                    lesson.id === "lesson-6"
                  )
                );

              /*
                =====================================
                امتحان المحاضرة الأولى لأولى ثانوي
                يظهر قبل المحاضرة الثانية
                =====================================
              */

              const showFirstSecondaryExamBeforeSecondLesson =
                isFirstSecondaryCourse &&
                course.id !== "first-month-2-course" &&
                lessonIndex === 1 &&
                firstLesson;

              /*
                =====================================
                امتحان المحاضرة الأولى لتانية ثانوي
                يظهر قبل المحاضرة الثانية
                =====================================
              */

              const showSecondSecondaryExamBeforeSecondLesson =
                course?.id !== "second-month-2-course" &&
                isSecondSecondaryCourse &&
                lessonIndex === 1 &&
                firstLesson;

              /*
                =====================================
                امتحان المحاضرة الأولى لتالتة
                يظهر قبل المحاضرة الثانية
                =====================================
              */

              const showSecondSecondaryExamBeforeThirdLesson =
                course?.id !== "second-month-2-course" &&
                isSecondSecondaryCourse &&
                lesson.id === "lesson-3" &&
                secondLesson;

              const showFirstExamBeforeSecondLesson =
                !isOctoberReviewLesson &&
                !isThirdSeventhLesson &&
                !isThirdEighthLesson &&
                !isThirdNinthLesson &&
                !isThirdTenthLesson &&
                !isThirdEleventhLesson &&
                !isThirdTwelfthLesson &&
                !isThirdThirteenthLesson &&
                !isThirdFourteenthLesson &&
                !isSecondLectureFiveSixCourse &&
                (isThirdSecondaryCourse &&
                  lesson.id !== "lesson-6" &&
                  lessonIndex === 1 &&
                  firstLesson);

              /*
                =====================================
                امتحان المحاضرة الثانية لتالتة
                يظهر قبل المحاضرة الثالثة
                =====================================
              */

              const showSecondExamBeforeThirdLesson =
                !isOctoberReviewLesson &&
                !isThirdSeventhLesson &&
                !isThirdEighthLesson &&
                !isThirdNinthLesson &&
                !isThirdTenthLesson &&
                !isThirdEleventhLesson &&
                !isThirdTwelfthLesson &&
                !isThirdThirteenthLesson &&
                !isThirdFourteenthLesson &&
                (                isThirdSecondaryCourse &&
                lesson.id !== "lesson-6" &&
                lessonIndex === 2 &&
                secondLesson);

              /*
                =====================================
                امتحان المحاضرة الثالثة لتالتة
                يظهر قبل المحاضرة الرابعة
                =====================================
              */

              const showThirdExamBeforeFourthLesson =
                !isOctoberReviewLesson &&
                !isThirdSeventhLesson &&
                !isThirdEighthLesson &&
                !isThirdNinthLesson &&
                !isThirdTenthLesson &&
                !isThirdEleventhLesson &&
                !isThirdTwelfthLesson &&
                !isThirdThirteenthLesson &&
                !isThirdFourteenthLesson &&
                (                isThirdSecondaryCourse &&
                lesson.id !== "lesson-6" &&
                lessonIndex === 3 &&
                thirdLesson);

              const showFourthExamBeforeFifthLesson =
                !isOctoberReviewLesson &&
                !isThirdSeventhLesson &&
                !isThirdEighthLesson &&
                !isThirdNinthLesson &&
                !isThirdTenthLesson &&
                !isThirdEleventhLesson &&
                !isThirdTwelfthLesson &&
                !isThirdThirteenthLesson &&
                !isThirdFourteenthLesson &&
                (                isThirdSecondaryCourse &&
                lesson.id !== "lesson-6" &&
                lesson.id ===
                  "lesson-5" &&
                (
                  (
                    fourthLesson &&
                    (
                      fourthLesson.exam1 === true ||
                      hasValue(
                        fourthLesson.exam1Key
                      )
                    )
                  ) ||
                  hasValue(
                    lesson.entryExamKey
                  )
                ));

              const showFirstSecondaryExamBeforeThirdLesson =
                isFirstSecondaryCourse &&
                lesson.id === "lesson-3";

              // امتحان المحاضرة الرابعة لأولى ثانوي يظهر قبل بطاقة المحاضرة الرابعة.
              const showFirstSecondaryExamBeforeFourthLesson =
                isFirstSecondaryCourse &&
                (lesson.id === "lesson-4" || lesson.courseLectureKey === "first-secondary-lecture-4") &&
                hasValue(lesson.exam1Key);

              const showSecondSecondaryExamBeforeFourthLesson =
                isSecondSecondaryCourse &&
                lesson.id === "lesson-4";

              const showSecondSecondaryExamBeforeFifthLesson =
                ["second-month-2-course", "second-term-course"].includes(course.id) &&
                isSecondFifthLesson &&
                hasValue(lesson.exam1Key);

              // امتحان المحاضرة الخامسة يظل ظاهرًا في المحاضرة الخامسة فقط.
              // لا نعرضه داخل بطاقة المحاضرة السادسة حتى لو وصلت بيانات امتحان قديمة معها.
              const showFirstSecondaryExamBeforeFifthLesson =
                isFirstSecondaryCourse &&
                !isFirstSixthLesson &&
                (lesson.id === "lesson-5" || lesson.courseLectureKey === "first-secondary-lecture-5") &&
                !String(lesson.title || "").includes("المحاضرة السادسة") &&
                hasValue(lesson.exam1Key);

              const showFirstSecondaryExamBeforeSixthLesson =
                isFirstSixthLesson &&
                hasValue(lesson.exam1Key);

              const showThirdExamBeforeSixthLesson =
                !isOctoberReviewLesson &&
                !isThirdSeventhLesson &&
                !isThirdEighthLesson &&
                !isThirdNinthLesson &&
                !isThirdTenthLesson &&
                !isThirdEleventhLesson &&
                !isThirdTwelfthLesson &&
                !isThirdThirteenthLesson &&
                !isThirdFourteenthLesson &&
                (                isThirdSecondaryCourse &&
                lesson.id === "lesson-6");

              return (
                <div key={lessonId} style={{ display: "contents" }}>
                  {isThirdSeventhLesson && renderComprehensiveExamCard()}
                  {isFirstEighthLesson && renderComprehensiveExamCard()}
                  {isSecondFifthLesson && renderComprehensiveExamCard()}
                  <div
                  style={{
                    background:
                      "#fff",

                    border:
                      "1px solid #e2d3c5",

                    borderRadius:
                      "18px",

                    overflow:
                      "hidden",

                    boxShadow:
                      "0 7px 20px rgba(0,0,0,0.06)",
                  }}
                >
                  {/* =====================================
                      رأس المحاضرة
                  ===================================== */}

                  <button
                    type="button"
                    onClick={() =>
                      toggleLesson(
                        lessonId
                      )
                    }
                    style={{
                      width:
                        "100%",

                      minHeight:
                        "82px",

                      border:
                        "none",

                      background:
                        "#fff",

                      padding:
                        "18px 20px",

                      cursor:
                        "pointer",

                      display:
                        "flex",

                      alignItems:
                        "center",

                      justifyContent:
                        "space-between",

                      gap:
                        "15px",

                      textAlign:
                        "right",

                      color:
                        "#31271f",
                    }}
                  >
                    <div
                      style={{
                        display:
                          "flex",

                        alignItems:
                          "center",

                        gap:
                          "12px",
                      }}
                    >
                      <div
                        style={{
                          width:
                            "44px",

                          height:
                            "44px",

                          borderRadius:
                            "12px",

                          display:
                            "flex",

                          alignItems:
                            "center",

                          justifyContent:
                            "center",

                          background:
                            unlocked
                              ? "#e7f6ed"
                              : "#f2ebe5",

                          color:
                            unlocked
                              ? "#168d55"
                              : "#6f4930",

                          flexShrink:
                            0,
                        }}
                      >
                        {unlocked ? (
                          <FaBookOpen />
                        ) : (
                          <FaLock />
                        )}
                      </div>

                      <div>
                        <h2
                          style={{
                            margin:
                              0,

                            fontSize:
                              "20px",
                          }}
                        >
                          {lesson.title ||
                            `المحاضرة ${lessonNumber}`}
                        </h2>

                        <span
                          style={{
                            display:
                              "inline-block",

                            marginTop:
                              "5px",

                            fontSize:
                              "13px",

                            fontWeight:
                              "700",

                            color:
                              unlocked
                                ? "#168d55"
                                : "#8a6a52",
                          }}
                        >
                          {!unlocked
                            ? (
                                isFirstSecondLesson ||
                                isSecondSecondLesson ||
                                isThirdSecondLesson ||
                                isThirdThirdLesson ||
                                isThirdFourthLesson
                              )
                              ? "فعّل المحاضرة بالكود لفتح الامتحان"
                              : "اضغط لعرض تفاصيل المحاضرة"
                            : isFirstSecondLesson &&
                                !isFirstLecture1ExamCompleted
                              ? "تم التفعيل - سلّم الامتحان لفتح الفيديو"
                              : isSecondSecondLesson &&
                                  !isSecondLecture1ExamCompleted
                                ? "تم التفعيل - سلّم الامتحان لفتح الفيديو"
                                : isThirdSecondLesson &&
                                    !isThirdLecture1ExamCompleted
                                  ? "تم التفعيل - سلّم الامتحان لفتح الفيديو"
                                  : isThirdThirdLesson &&
                                      !isThirdLecture2ExamCompleted
                                    ? "تم التفعيل - سلّم الامتحان لفتح الفيديو"
                                    : isThirdFourthLesson &&
                                        !isThirdLecture3ExamCompleted
                                      ? "تم التفعيل - سلّم الامتحان لفتح الفيديو"
                                      : "المحاضرة متاحة"}
                        </span>
                      </div>
                    </div>

                    {opened ? (
                      <FaChevronUp />
                    ) : (
                      <FaChevronDown />
                    )}
                  </button>

                  {/* =====================================
                      محتويات المحاضرة
                  ===================================== */}

                  {opened && (
                    <div
                      style={{
                        padding:
                          "18px",

                        borderTop:
                          "1px solid #eee2d7",
                      }}
                    >
                      {lesson.description && (
                        <p
                          style={{
                            margin:
                              "0 0 16px",

                            color:
                              "#746256",

                            lineHeight:
                              "1.8",
                          }}
                        >
                          {
                            lesson.description
                          }
                        </p>
                      )}

                      {/* =====================================
                          امتحان المحاضرة الأولى - أولى ثانوي
                          قبل المحاضرة الثانية
                      ===================================== */}

                      {showFirstSecondaryExamBeforeSecondLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${
                            unlocked
                              ? "available"
                              : "locked"
                          }`}
                          disabled={
                            !unlocked
                          }
                          onClick={() =>
                            onOpenExam?.(
                              firstLesson,
                              firstLesson.exam1Key ||
                                "firstLecture1Exam"
                            )
                          }
                          style={{
                            width:
                              "100%",

                            marginBottom:
                              "14px",
                          }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (
                              isFirstLecture1ExamCompleted ? (
                                <FaCheckCircle />
                              ) : (
                                <FaClipboardCheck />
                              )
                            ) : (
                              <FaLock />
                            )}
                          </div>

                          <div className="course-content-card-info">
                            <h3>
                              {firstLesson.exam1Title ||
                                "امتحان المحاضرة الأولى"}
                            </h3>

                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الثانية بالكود أولًا"
                                : isFirstLecture1ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك فتحه لمراجعة النتيجة"
                                  : "ابدأ الامتحان - بعد تسليمه يفتح فيديو المحاضرة الثانية"}
                            </p>
                          </div>

                          {isFirstLecture1ExamCompleted && (
                            <FaCheckCircle className="course-content-completed-icon" />
                          )}
                        </button>
                      )}

                      {/* =====================================
                          امتحان قبل المحاضرة الرابعة - أولى ثانوي
                          يظهر قبل فيديو المحاضرة الرابعة
                      ===================================== */}

                      {showFirstSecondaryExamBeforeFourthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() =>
                            onOpenExam?.(
                              lesson,
                              lesson.exam1Key || "firstLecture4Exam"
                            )
                          }
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? <FaClipboardCheck /> : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان قبل المحاضرة الرابعة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الرابعة بالكود أولًا"
                                : "ابدأ الامتحان أولًا؛ وبعد تسليمه افتح فيديو المحاضرة الرابعة"}
                            </p>
                          </div>
                        </button>
                      )}

                      {/* امتحان المحاضرة الخامسة لأولى ثانوي يظهر قبل الفيديو */}
                      {showFirstSecondaryExamBeforeFifthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "firstLecture5Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? <FaClipboardCheck /> : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان قبل المحاضرة الخامسة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل الكورس أولًا لفتح الامتحان"
                                : isFirstLecture5ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك مراجعة النتيجة"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الخامسة"}
                            </p>
                          </div>
                          {isFirstLecture5ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان ما قبل المحاضرة السادسة - أولى ثانوي */}
                      {showFirstSecondaryExamBeforeSixthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "firstLecture6Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (isFirstLecture6ExamCompleted ? <FaCheckCircle /> : <FaClipboardCheck />) : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان قبل المحاضرة السادسة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة السادسة بالكود أولًا"
                                : isFirstLecture6ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك مراجعة النتيجة"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة السادسة"}
                            </p>
                          </div>
                          {isFirstLecture6ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة الثانية - أولى ثانوي */}
                      {isFirstFinalRevisionLecture2 && hasValue(lesson.exam1Key) && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "firstFinalRevisionLecture2Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (isFirstFinalRevisionLecture2ExamCompleted ? <FaCheckCircle /> : <FaClipboardCheck />) : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان المحاضرة الثانية"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الثانية بالكود أولًا"
                                : isFirstFinalRevisionLecture2ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك مراجعة النتيجة"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الثانية"}
                            </p>
                          </div>
                          {isFirstFinalRevisionLecture2ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة الثامنة - أولى ثانوي */}
                      {isFirstEighthLesson && hasValue(lesson.exam1Key) && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "firstLecture8Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (isFirstLecture8ExamCompleted ? <FaCheckCircle /> : <FaClipboardCheck />) : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان المحاضرة الثامنة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الثامنة بالكود أولًا"
                                : isFirstLecture8ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك مراجعة النتيجة"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الثامنة"}
                            </p>
                          </div>
                          {isFirstLecture8ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة السابعة - أولى ثانوي */}
                      {isFirstSeventhLesson && hasValue(lesson.exam1Key) && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "firstLecture7Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (isFirstLecture7ExamCompleted ? <FaCheckCircle /> : <FaClipboardCheck />) : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان المحاضرة السابعة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة السابعة بالكود أولًا"
                                : isFirstLecture7ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك مراجعة النتيجة"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة السابعة"}
                            </p>
                          </div>
                          {isFirstLecture7ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة الرابعة عشرة - تالتة ثانوي: يظهر قبل فيديو الشرح */}
                      {isThirdFourteenthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.entryExamKey || "thirdLecture14Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (isThirdLecture14ExamCompleted ? <FaCheckCircle /> : <FaClipboardCheck />) : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.entryExamTitle || "امتحان المحاضرة الرابعة عشرة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الرابعة عشرة بالكود أولًا"
                                : isThirdLecture14ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الرابعة عشرة"}
                            </p>
                          </div>
                          {isThirdLecture14ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة الثالثة عشرة - تالتة ثانوي: يظهر قبل فيديو الشرح */}
                      {isThirdThirteenthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.entryExamKey || "thirdLecture13Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (isThirdLecture13ExamCompleted ? <FaCheckCircle /> : <FaClipboardCheck />) : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.entryExamTitle || "امتحان المحاضرة الثالثة عشرة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الثالثة عشرة بالكود أولًا"
                                : isThirdLecture13ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الثالثة عشرة"}
                            </p>
                          </div>
                          {isThirdLecture13ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة الثانية عشرة - تالتة ثانوي: يظهر قبل فيديو الشرح */}
                      {isThirdTwelfthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.entryExamKey || "thirdLecture12Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (isThirdLecture12ExamCompleted ? <FaCheckCircle /> : <FaClipboardCheck />) : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.entryExamTitle || "امتحان المحاضرة الثانية عشرة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الثانية عشرة بالكود أولًا"
                                : isThirdLecture12ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الثانية عشرة"}
                            </p>
                          </div>
                          {isThirdLecture12ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة الحادية عشر - تالتة ثانوي: يظهر قبل فيديو الشرح */}
                      {isThirdEleventhLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.entryExamKey || "thirdLecture11Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (isThirdLecture11ExamCompleted ? <FaCheckCircle /> : <FaClipboardCheck />) : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.entryExamTitle || "امتحان المحاضرة الحادية عشر"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الحادية عشر بالكود أولًا"
                                : isThirdLecture11ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الحادية عشر"}
                            </p>
                          </div>
                          {isThirdLecture11ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة التاسعة - تالتة ثانوي: يظهر قبل فيديو الشرح */}
                      {isThirdNinthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.entryExamKey || "thirdLecture9Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (isThirdLecture9ExamCompleted ? <FaCheckCircle /> : <FaClipboardCheck />) : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.entryExamTitle || "امتحان المحاضرة التاسعة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة التاسعة بالكود أولًا"
                                : isThirdLecture9ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة التاسعة"}
                            </p>
                          </div>
                          {isThirdLecture9ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة الثامنة - تالتة ثانوي: يظهر قبل فيديو الشرح */}
                      {isThirdEighthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.entryExamKey || "thirdLecture8Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (isThirdLecture8ExamCompleted ? <FaCheckCircle /> : <FaClipboardCheck />) : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.entryExamTitle || "امتحان المحاضرة الثامنة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الثامنة بالكود أولًا"
                                : isThirdLecture8ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الثامنة"}
                            </p>
                          </div>
                          {isThirdLecture8ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* =====================================
                          امتحان المحاضرة الأولى - تانية ثانوي
                          قبل المحاضرة الثانية
                      ===================================== */}

                      {showSecondSecondaryExamBeforeSecondLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${
                            unlocked
                              ? "available"
                              : "locked"
                          }`}
                          disabled={
                            !unlocked
                          }
                          onClick={() =>
                            onOpenExam?.(
                              firstLesson,
                              firstLesson.exam1Key ||
                                "secondLecture1Exam"
                            )
                          }
                          style={{
                            width:
                              "100%",

                            marginBottom:
                              "14px",
                          }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (
                              isSecondLecture1ExamCompleted ? (
                                <FaCheckCircle />
                              ) : (
                                <FaClipboardCheck />
                              )
                            ) : (
                              <FaLock />
                            )}
                          </div>

                          <div className="course-content-card-info">
                            <h3>
                              {firstLesson.exam1Title ||
                                "امتحان المحاضرة الأولى"}
                            </h3>

                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الثانية بالكود أولًا"
                                : isSecondLecture1ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك فتحه لمراجعة النتيجة"
                                  : "ابدأ الامتحان - بعد تسليمه يفتح فيديو المحاضرة الثانية"}
                            </p>
                          </div>

                          {isSecondLecture1ExamCompleted && (
                            <FaCheckCircle className="course-content-completed-icon" />
                          )}
                        </button>
                      )}

                      {/* =====================================
                          امتحان المحاضرة الثانية - أولى ثانوي
                          قبل المحاضرة الثالثة
                      ===================================== */}
                      {showFirstSecondaryExamBeforeThirdLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${
                            unlocked ? "available" : "locked"
                          }`}
                          disabled={!unlocked}
                          onClick={() =>
                            onOpenExam?.(
                              lesson,
                              "firstLecture2Exam"
                            )
                          }
                          style={{
                            width: "100%",
                            marginBottom: "14px",
                          }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (
                              isFirstLecture2ExamCompleted ? (
                                <FaCheckCircle />
                              ) : (
                                <FaClipboardCheck />
                              )
                            ) : (
                              <FaLock />
                            )}
                          </div>
                          <div className="course-content-card-info">
                            <h3>امتحان المحاضرة الثانية</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الثالثة بالكود أولًا"
                                : isFirstLecture2ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك فتحه لمراجعة النتيجة"
                                  : "ابدأ الامتحان - بعد تسليمه يفتح فيديو المحاضرة الثالثة"}
                            </p>
                          </div>
                          {isFirstLecture2ExamCompleted && (
                            <FaCheckCircle className="course-content-completed-icon" />
                          )}
                        </button>
                      )}

                      {/* =====================================
                          امتحان المحاضرة الثانية - تانية ثانوي
                          قبل المحاضرة الثالثة
                      ===================================== */}

                      {showSecondSecondaryExamBeforeThirdLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${
                            unlocked
                              ? "available"
                              : "locked"
                          }`}
                          disabled={!unlocked}
                          onClick={() =>
                            onOpenExam?.(
                              secondLesson,
                              secondLesson.exam1Key ||
                                "secondLecture2Exam"
                            )
                          }
                          style={{
                            width: "100%",
                            marginBottom: "14px",
                          }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (
                              isSecondLecture2ExamCompleted ? (
                                <FaCheckCircle />
                              ) : (
                                <FaClipboardCheck />
                              )
                            ) : (
                              <FaLock />
                            )}
                          </div>

                          <div className="course-content-card-info">
                            <h3>
                              {secondLesson.exam1Title ||
                                "امتحان المحاضرة الثانية"}
                            </h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الثالثة بالكود أولًا"
                                : isSecondLecture2ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك فتحه لمراجعة النتيجة"
                                  : "ابدأ الامتحان - بعد تسليمه يفتح فيديو المحاضرة الثالثة"}
                            </p>
                          </div>

                          {isSecondLecture2ExamCompleted && (
                            <FaCheckCircle className="course-content-completed-icon" />
                          )}
                        </button>
                      )}

                      {/* =====================================
                          امتحان المحاضرة الثالثة - تانية ثانوي
                          قبل المحاضرة الرابعة
                      ===================================== */}
                      {showSecondSecondaryExamBeforeFourthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${
                            unlocked ? "available" : "locked"
                          }`}
                          disabled={!unlocked}
                          onClick={() =>
                            onOpenExam?.(
                              lesson,
                              "secondLecture3Exam"
                            )
                          }
                          style={{
                            width: "100%",
                            marginBottom: "14px",
                          }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (
                              isSecondLecture3ExamCompleted ? (
                                <FaCheckCircle />
                              ) : (
                                <FaClipboardCheck />
                              )
                            ) : (
                              <FaLock />
                            )}
                          </div>
                          <div className="course-content-card-info">
                            <h3>امتحان المحاضرة الثالثة</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الرابعة بالكود أولًا"
                                : isSecondLecture3ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك فتحه لمراجعة النتيجة"
                                  : "ابدأ الامتحان - بعد تسليمه يفتح فيديو المحاضرة الرابعة"}
                            </p>
                          </div>
                          {isSecondLecture3ExamCompleted && (
                            <FaCheckCircle className="course-content-completed-icon" />
                          )}
                        </button>
                      )}

                      {/* امتحان قبل المحاضرة الخامسة - تانية ثانوي */}
                      {showSecondSecondaryExamBeforeFifthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "secondLecture4Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (isSecondLecture4ExamCompleted ? <FaCheckCircle /> : <FaClipboardCheck />) : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان قبل المحاضرة الخامسة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الخامسة بالكود أولًا"
                                : isSecondLecture4ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك مراجعة النتيجة"
                                  : "ابدأ الامتحان قبل مشاهدة المحاضرة الخامسة"}
                            </p>
                          </div>
                          {isSecondLecture4ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* =====================================
                          امتحان المحاضرة الأولى - تالتة ثانوي
                          قبل المحاضرة الثانية
                      ===================================== */}

                      {showFirstExamBeforeSecondLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${
                            unlocked
                              ? "available"
                              : "locked"
                          }`}
                          disabled={
                            !unlocked
                          }
                          onClick={() =>
                            onOpenExam?.(
                              firstLesson,
                              firstLesson.exam1Key ||
                                "exam1"
                            )
                          }
                          style={{
                            width:
                              "100%",

                            marginBottom:
                              "14px",
                          }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (
                              isThirdLecture1ExamCompleted ? (
                                <FaCheckCircle />
                              ) : (
                                <FaClipboardCheck />
                              )
                            ) : (
                              <FaLock />
                            )}
                          </div>

                          <div className="course-content-card-info">
                            <h3>
                              {firstLesson.exam1Title ||
                                "امتحان المحاضرة الأولى"}
                            </h3>

                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الثانية بالكود أولًا"
                                : isThirdLecture1ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك فتحه لمراجعة النتيجة"
                                  : "ابدأ الامتحان - بعد تسليمه يفتح فيديو المحاضرة الثانية"}
                            </p>
                          </div>

                          {isThirdLecture1ExamCompleted && (
                            <FaCheckCircle className="course-content-completed-icon" />
                          )}
                        </button>
                      )}

                      {/* =====================================
                          امتحان المحاضرة الثانية - تالتة ثانوي
                          قبل المحاضرة الثالثة
                      ===================================== */}

                      {showSecondExamBeforeThirdLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${
                            unlocked
                              ? "available"
                              : "locked"
                          }`}
                          disabled={
                            !unlocked
                          }
                          onClick={() =>
                            onOpenExam?.(
                              secondLesson,
                              secondLesson.exam1Key ||
                                "thirdLecture2Exam"
                            )
                          }
                          style={{
                            width:
                              "100%",

                            marginBottom:
                              "14px",
                          }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (
                              isThirdLecture2ExamCompleted ? (
                                <FaCheckCircle />
                              ) : (
                                <FaClipboardCheck />
                              )
                            ) : (
                              <FaLock />
                            )}
                          </div>

                          <div className="course-content-card-info">
                            <h3>
                              {secondLesson.exam1Title ||
                                "امتحان المحاضرة الثانية"}
                            </h3>

                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الثالثة بالكود أولًا"
                                : isThirdLecture2ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك فتحه لمراجعة النتيجة"
                                  : "ابدأ الامتحان - بعد تسليمه يفتح فيديو المحاضرة الثالثة"}
                            </p>
                          </div>

                          {isThirdLecture2ExamCompleted && (
                            <FaCheckCircle className="course-content-completed-icon" />
                          )}
                        </button>
                      )}

                      {/* =====================================
                          امتحان المحاضرة الثالثة - تالتة ثانوي
                          قبل المحاضرة الرابعة
                      ===================================== */}

                      {showThirdExamBeforeFourthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${
                            unlocked
                              ? "available"
                              : "locked"
                          }`}
                          disabled={
                            !unlocked
                          }
                          onClick={() =>
                            onOpenExam?.(
                              thirdLesson,
                              thirdLesson.exam1Key ||
                                "thirdLecture3Exam"
                            )
                          }
                          style={{
                            width:
                              "100%",

                            marginBottom:
                              "14px",
                          }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (
                              isThirdLecture3ExamCompleted ? (
                                <FaCheckCircle />
                              ) : (
                                <FaClipboardCheck />
                              )
                            ) : (
                              <FaLock />
                            )}
                          </div>

                          <div className="course-content-card-info">
                            <h3>
                              {thirdLesson.exam1Title ||
                                "امتحان المحاضرة الثالثة"}
                            </h3>

                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الرابعة بالكود أولًا"
                                : isThirdLecture3ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك فتحه لمراجعة النتيجة"
                                  : "ابدأ الامتحان - بعد تسليمه يفتح فيديو المحاضرة الرابعة"}
                            </p>
                          </div>

                          {isThirdLecture3ExamCompleted && (
                            <FaCheckCircle className="course-content-completed-icon" />
                          )}
                        </button>
                      )}

                      {/* =====================================
                          امتحان المحاضرة الرابعة - تالتة ثانوي
                          قبل المحاضرة الخامسة
                      ===================================== */}

                      {showFourthExamBeforeFifthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${
                            unlocked
                              ? "available"
                              : "locked"
                          }`}
                          disabled={!unlocked}
                          onClick={() =>
                            onOpenExam?.(
                              fourthLesson || lesson,
                              fourthLesson?.exam1Key ||
                                lesson.entryExamKey ||
                                "thirdLecture4Exam"
                            )
                          }
                          style={{
                            width: "100%",
                            marginBottom: "14px",
                          }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (
                              isThirdLecture4ExamCompleted ? (
                                <FaCheckCircle />
                              ) : (
                                <FaClipboardCheck />
                              )
                            ) : (
                              <FaLock />
                            )}
                          </div>

                          <div className="course-content-card-info">
                            <h3>
                              {fourthLesson?.exam1Title ||
                                lesson.entryExamTitle ||
                                "امتحان المحاضرة الرابعة"}
                            </h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة الخامسة بالكود أولًا"
                                : isThirdLecture4ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك فتحه لمراجعة النتيجة"
                                  : "ابدأ الامتحان - بعد تسليمه يفتح فيديو المحاضرة الخامسة"}
                            </p>
                          </div>

                          {isThirdLecture4ExamCompleted && (
                            <FaCheckCircle className="course-content-completed-icon" />
                          )}
                        </button>
                      )}

                      {/* =====================================
                          امتحان المحاضرة الخامسة - تالتة ثانوي
                          قبل المحاضرة السادسة
                      ===================================== */}
                      {showThirdExamBeforeSixthLesson && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${
                            unlocked ? "available" : "locked"
                          }`}
                          disabled={!unlocked}
                          onClick={() =>
                            onOpenExam?.(
                              lesson,
                              "thirdLecture5Exam"
                            )
                          }
                          style={{
                            width: "100%",
                            marginBottom: "14px",
                          }}
                        >
                          <div className="course-content-card-icon">
                            {unlocked ? (
                              isThirdLecture5ExamCompleted ? (
                                <FaCheckCircle />
                              ) : (
                                <FaClipboardCheck />
                              )
                            ) : (
                              <FaLock />
                            )}
                          </div>
                          <div className="course-content-card-info">
                            <h3>امتحان المحاضرة الخامسة</h3>
                            <p>
                              {!unlocked
                                ? "فعّل المحاضرة السادسة بالكود أولًا"
                                : isThirdLecture5ExamCompleted
                                  ? "تم تسليم الامتحان - يمكنك فتحه لمراجعة النتيجة"
                                  : "ابدأ الامتحان - بعد تسليمه يفتح فيديو المحاضرة السادسة"}
                            </p>
                          </div>
                          {isThirdLecture5ExamCompleted && (
                            <FaCheckCircle className="course-content-completed-icon" />
                          )}
                        </button>
                      )}

                      {/* امتحان ما قبل المحاضرة السابعة لتانية ثانوي: يظهر قبل فيديو الشرح */}
                      {isSecondSeventhLesson && hasExam1 && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "secondLecture7Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {isSecondLecture7ExamCompleted ? <FaCheckCircle /> : unlocked ? <FaClipboardCheck /> : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان قبل المحاضرة السابعة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل الكورس أو المحاضرة أولًا لفتح الامتحان"
                                : isSecondLecture7ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة السابعة"}
                            </p>
                          </div>
                          {isSecondLecture7ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة التاسعة - تانية ثانوي: يظهر قبل فيديو الشرح */}
                      {isSecondNinthLesson && hasExam1 && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "secondLecture9Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {isSecondLecture9ExamCompleted ? <FaCheckCircle /> : unlocked ? <FaClipboardCheck /> : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان المحاضرة التاسعة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل الكورس أو المحاضرة أولًا لفتح الامتحان"
                                : isSecondLecture9ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة التاسعة"}
                            </p>
                          </div>
                          {isSecondLecture9ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة العاشرة - تانية ثانوي: يظهر قبل فيديو الشرح */}
                      {isSecondTenthLesson && hasExam1 && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "secondLecture10Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {isSecondLecture10ExamCompleted ? <FaCheckCircle /> : unlocked ? <FaClipboardCheck /> : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان المحاضرة العاشرة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل الكورس أو المحاضرة أولًا لفتح الامتحان"
                                : isSecondLecture10ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة العاشرة"}
                            </p>
                          </div>
                          {isSecondLecture10ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة الثالثة عشرة - تانية ثانوي: يظهر قبل فيديو الشرح */}
                      {isSecondThirteenthLesson && hasExam1 && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "secondLecture13Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {isSecondLecture13ExamCompleted ? <FaCheckCircle /> : unlocked ? <FaClipboardCheck /> : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان المحاضرة الثالثة عشرة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل الكورس أو المحاضرة أولًا لفتح الامتحان"
                                : isSecondLecture13ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الثالثة عشرة"}
                            </p>
                          </div>
                          {isSecondLecture13ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة الثانية عشرة - تانية ثانوي: يظهر قبل فيديو الشرح */}
                      {isSecondTwelfthLesson && hasExam1 && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "secondLecture12Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {isSecondLecture12ExamCompleted ? <FaCheckCircle /> : unlocked ? <FaClipboardCheck /> : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان المحاضرة الثانية عشرة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل الكورس أو المحاضرة أولًا لفتح الامتحان"
                                : isSecondLecture12ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الثانية عشرة"}
                            </p>
                          </div>
                          {isSecondLecture12ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان المحاضرة الحادية عشر - تانية ثانوي: يظهر قبل فيديو الشرح */}
                      {isSecondEleventhLesson && hasExam1 && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "secondLecture11Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {isSecondLecture11ExamCompleted ? <FaCheckCircle /> : unlocked ? <FaClipboardCheck /> : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان المحاضرة الحادية عشر"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل الكورس أو المحاضرة أولًا لفتح الامتحان"
                                : isSecondLecture11ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الحادية عشر"}
                            </p>
                          </div>
                          {isSecondLecture11ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* امتحان ما قبل المحاضرة الثامنة لتانية ثانوي: يظهر قبل فيديو الشرح */}
                      {isSecondEighthLesson && hasExam1 && (
                        <button
                          type="button"
                          className={`course-content-card exam-card ${unlocked ? "available" : "locked"}`}
                          disabled={!unlocked}
                          onClick={() => onOpenExam?.(lesson, lesson.exam1Key || "secondLecture8Exam")}
                          style={{ width: "100%", marginBottom: "14px" }}
                        >
                          <div className="course-content-card-icon">
                            {isSecondLecture8ExamCompleted ? <FaCheckCircle /> : unlocked ? <FaClipboardCheck /> : <FaLock />}
                          </div>
                          <div className="course-content-card-info">
                            <h3>{lesson.exam1Title || "امتحان قبل المحاضرة الثامنة"}</h3>
                            <p>
                              {!unlocked
                                ? "فعّل الكورس أو المحاضرة أولًا لفتح الامتحان"
                                : isSecondLecture8ExamCompleted
                                  ? "تم تسليم الامتحان - فيديو الشرح متاح الآن"
                                  : "سلّم الامتحان أولًا لفتح فيديو المحاضرة الثامنة"}
                            </p>
                          </div>
                          {isSecondLecture8ExamCompleted && <FaCheckCircle className="course-content-completed-icon" />}
                        </button>
                      )}

                      {/* =====================================
                          فيديو المحاضرة + كود التفعيل
                      ===================================== */}

                      {(hasVideo ||
                        !unlocked) && (
                        <div
                          style={{
                            display:
                              "flex",

                            flexWrap:
                              "wrap",

                            gap:
                              "14px",

                            alignItems:
                              "stretch",

                            marginBottom:
                              "14px",
                          }}
                        >
                          {/* =========================
                              فيديو الشرح
                          ========================= */}

                          {hasVideo && (
                            <button
                              type="button"
                              className={`course-content-card video-card ${
                                canOpenVideo
                                  ? ""
                                  : "locked"
                              }`}
                              disabled={
                                !canOpenVideo
                              }
                              onClick={() =>
                                onOpenVideo?.(
                                  lesson
                                )
                              }
                              style={{
                                flex:
                                  unlocked
                                    ? "1 1 100%"
                                    : "1 1 55%",

                                minWidth:
                                  "260px",

                                margin:
                                  0,
                              }}
                            >
                              <div className="course-content-card-icon">
                                {canOpenVideo ? (
                                  <FaPlay />
                                ) : (
                                  <FaLock />
                                )}
                              </div>

                              <div className="course-content-card-info">
                                <h3>
                                  {lesson.videoTitle ||
                                    "فيديو شرح المحاضرة"}
                                </h3>

                                <p>
                                  {!unlocked
                                    ? "فعّل المحاضرة بالكود أولًا"
                                    : isFirstSecondLesson &&
                                        !isFirstLecture1ExamCompleted
                                      ? "سلّم امتحان المحاضرة الأولى أولًا لفتح الفيديو"
                                      : isSecondSecondLesson &&
                                          !isSecondLecture1ExamCompleted
                                        ? "سلّم امتحان المحاضرة الأولى أولًا لفتح الفيديو"
                                        : (isSecondFifthLesson || isSecondSixthLesson) &&
                                            !isCenterStudent &&
                                            !isSecondComprehensiveExamCompleted
                                          ? "ادخل الامتحان الشامل وسلّمه أولًا لفتح المحاضرتين الخامسة والسادسة"
                                          : isSecondSeventhLesson &&
                                              !isSecondLecture7ExamCompleted
                                            ? "سلّم امتحان ما قبل المحاضرة السابعة أولًا لفتح فيديو الشرح"
                                            : isSecondEighthLesson &&
                                                !isSecondLecture8ExamCompleted
                                              ? "سلّم امتحان ما قبل المحاضرة الثامنة أولًا لفتح فيديو الشرح"
                                              : isSecondNinthLesson &&
                                                  !isSecondLecture9ExamCompleted
                                                ? "سلّم امتحان المحاضرة التاسعة أولًا لفتح فيديو الشرح"
                                                : isSecondTenthLesson &&
                                                    !isSecondLecture10ExamCompleted
                                                  ? "سلّم امتحان المحاضرة العاشرة أولًا لفتح فيديو الشرح"
                                                  : isSecondEleventhLesson &&
                                                      !isSecondLecture11ExamCompleted
                                                    ? "سلّم امتحان المحاضرة الحادية عشر أولًا لفتح فيديو الشرح"
                                                    : isSecondTwelfthLesson &&
                                                      !isSecondLecture12ExamCompleted
                                                    ? "سلّم امتحان المحاضرة الثانية عشرة أولًا لفتح فيديو الشرح"
                                                    : isSecondThirteenthLesson &&
                                                      !isSecondLecture13ExamCompleted
                                                    ? "سلّم امتحان المحاضرة الثالثة عشرة أولًا لفتح فيديو الشرح"
                                                    : isFirstSeventhLesson &&
                                                  !isFirstLecture7ExamCompleted
                                                ? "سلّم امتحان المحاضرة السابعة أولًا لفتح فيديو الشرح"
                                                : isFirstFinalRevisionLecture2 &&
                                                    !isFirstFinalRevisionLecture2ExamCompleted
                                                  ? "سلّم امتحان المحاضرة الثانية أولًا لفتح فيديو الشرح"
                                                : isFirstEighthLesson &&
                                                    !isFirstLecture8ExamCompleted
                                                  ? "سلّم امتحان المحاضرة الثامنة أولًا لفتح فيديو الشرح"
                                                  : isThirdEighthLesson &&
                                                    !isThirdLecture8ExamCompleted
                                                  ? "سلّم امتحان المحاضرة الثامنة أولًا لفتح فيديو الشرح"
                                                  : isThirdNinthLesson &&
                                                      !isThirdLecture9ExamCompleted
                                                    ? "سلّم امتحان المحاضرة التاسعة أولًا لفتح فيديو الشرح"
                                                    : isThirdEleventhLesson &&
                                                      !isThirdLecture11ExamCompleted
                                                    ? "سلّم امتحان المحاضرة الحادية عشر أولًا لفتح فيديو الشرح"
                                                    : isThirdTwelfthLesson &&
                                                      !isThirdLecture12ExamCompleted
                                                    ? "سلّم امتحان المحاضرة الثانية عشرة أولًا لفتح فيديو الشرح"
                                                    : isThirdThirteenthLesson &&
                                                      !isThirdLecture13ExamCompleted
                                                    ? "سلّم امتحان المحاضرة الثالثة عشرة أولًا لفتح فيديو الشرح"
                                                    : isThirdFourteenthLesson &&
                                                      !isThirdLecture14ExamCompleted
                                                    ? "سلّم امتحان المحاضرة الرابعة عشرة أولًا لفتح فيديو الشرح"
                                                    : isThirdSecondLesson &&
                                            !isThirdLecture1ExamCompleted
                                          ? "سلّم امتحان المحاضرة الأولى أولًا لفتح الفيديو"
                                          : isThirdThirdLesson &&
                                              !isThirdLecture2ExamCompleted
                                            ? "سلّم امتحان المحاضرة الثانية أولًا لفتح الفيديو"
                                            : isThirdFourthLesson &&
                                                !isThirdLecture3ExamCompleted
                                              ? "سلّم امتحان المحاضرة الثالثة أولًا لفتح الفيديو"
                                              : "اضغط لمشاهدة شرح المحاضرة"}
                                </p>

                                {lesson.duration && (
                                  <span>
                                    <FaClock />

                                    مدة الفيديو:{" "}
                                    {
                                      lesson.duration
                                    }
                                  </span>
                                )}
                              </div>

                              {watched && (
                                <FaCheckCircle className="course-content-completed-icon" />
                              )}
                            </button>
                          )}

                          {/* =====================================
                              كود تفعيل المحاضرة
                          ===================================== */}

                          {!unlocked && !hasComprehensiveCourseSubscription && (
                            <div
                              style={{
                                flex:
                                  "0 1 300px",

                                width:
                                  "300px",

                                maxWidth:
                                  "100%",

                                minWidth:
                                  "240px",

                                padding:
                                  "14px",

                                boxSizing:
                                  "border-box",

                                borderRadius:
                                  "14px",

                                background:
                                  "#f8f3ed",

                                border:
                                  "1px solid #eadbcd",

                                display:
                                  "flex",

                                flexDirection:
                                  "column",

                                justifyContent:
                                  "center",
                              }}
                            >
                              <div
                                style={{
                                  display:
                                    "flex",

                                  alignItems:
                                    "center",

                                  gap:
                                    "7px",

                                  marginBottom:
                                    "10px",

                                  color:
                                    "#6f4930",

                                  fontWeight:
                                    "bold",
                                }}
                                >
                                <FaKey />

                                تفعيل المحاضرة بالكود
                              </div>

                              <input
                                type="text"
                                value={
                                  lessonActivationCodes?.[
                                    lesson.id
                                  ] ||
                                  ""
                                }
                                onChange={(
                                  event
                                ) =>
                                  onLessonCodeChange?.(
                                    lesson.id,
                                    event
                                      .target
                                      .value
                                  )
                                }
                                placeholder="اكتب كود المحاضرة"
                                autoComplete="off"
                                maxLength={
                                  20
                                }
                                style={{
                                  width:
                                    "100%",

                                  minHeight:
                                    "44px",

                                  padding:
                                    "9px 12px",

                                  marginBottom:
                                    "8px",

                                  boxSizing:
                                    "border-box",

                                  border:
                                    "1px solid #d7c2ae",

                                  borderRadius:
                                    "10px",

                                  background:
                                    "#fff",

                                  color:
                                    "#31271f",

                                  WebkitTextFillColor:
                                    "#31271f",

                                  caretColor:
                                    "#31271f",

                                  fontSize:
                                    "14px",

                                  fontWeight:
                                    "700",

                                  textAlign:
                                    "center",

                                  direction:
                                    "ltr",
                                }}
                              />

                              <button
                                type="button"
                                className="course-content-btn"
                                disabled={
                                  activatingLessonId ===
                                  lesson.id
                                }
                                onClick={() =>
                                  onActivateLessonCode?.(
                                    lesson
                                  )
                                }
                                style={{
                                  width:
                                    "100%",

                                  minHeight:
                                    "44px",
                                }}
                              >
                                <FaKey />

                                {activatingLessonId ===
                                lesson.id
                                  ? "جاري التفعيل..."
                                  : "تفعيل الدرس بالكود"}
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="course-content-items">
                        {/* =========================
                            PDF
                        ========================= */}

                        {hasPdf && (
                          <button
                            type="button"
                            className={`course-content-card pdf-card ${
                              unlocked
                                ? ""
                                : "locked"
                            }`}
                            disabled={
                              !unlocked
                            }
                            onClick={() =>
                              onOpenPdf?.(
                                lesson
                              )
                            }
                          >
                            <div className="course-content-card-icon">
                              {unlocked ? (
                                <FaFilePdf />
                              ) : (
                                <FaLock />
                              )}
                            </div>

                            <div className="course-content-card-info">
                              <h3>
                                {lesson.pdfTitle || "ملف المحاضرة"}
                              </h3>

                              <p>
                                {unlocked
                                  ? lesson.pdfTitle
                                    ? "اضغط لفتح الملزمة"
                                    : "اضغط لفتح ملف المحاضرة"
                                  : "المحاضرة مقفولة"}
                              </p>
                            </div>
                          </button>
                        )}

                        {/* =====================================
                            فيديو الواجب المباشر - تانية ثانوي

                            يفتح بعد مشاهدة 30%
                            بدون تسليم أو تصحيح
                        ===================================== */}

                        {hasDirectHomeworkVideo && !isSecondFifthLesson && !isSecondSixthLesson && (
                          <button
                            type="button"
                            className={`course-content-card video-card ${
                              canOpenVideo &&
                              watched
                                ? ""
                                : "locked"
                            }`}
                            disabled={
                              !canOpenVideo ||
                              !watched
                            }
                            onClick={() =>
                              onOpenHomework?.(lesson)
                            }
                          >
                            <div className="course-content-card-icon">
                              {canOpenVideo &&
                              watched ? (
                                <FaPlay />
                              ) : (
                                <FaLock />
                              )}
                            </div>

                            <div className="course-content-card-info">
                              <h3>
                                {lesson.homeworkTitle ||
                                  "فيديو الواجب"}
                              </h3>

                              <p>
                                {!unlocked
                                  ? "المحاضرة مقفولة"
                                  : isSecondSecondLesson &&
                                      !isSecondLecture1ExamCompleted
                                    ? "سلّم امتحان المحاضرة الأولى أولًا"
                                    : !watched
                                      ? "يفتح بعد مشاهدة 30% من فيديو المحاضرة"
                                      : "اضغط لمشاهدة فيديو الواجب"}
                              </p>
                            </div>
                          </button>
                        )}

                        {/* =====================================
                            الواجب
                            بعد مشاهدة 30%
                        ===================================== */}

                        {hasHomework &&
                          !hasDirectHomeworkVideo && (
                          <button
                            type="button"
                            className={`course-content-card exam-card ${
                              canOpenVideo &&
                              watched
                                ? "available"
                                : "locked"
                            }`}
                            disabled={
                              !canOpenVideo ||
                              !watched
                            }
                            onClick={() =>
                              onOpenHomework?.(
                                lesson
                              )
                            }
                          >
                            <div className="course-content-card-icon">
                              {canOpenVideo &&
                              watched ? (
                                <FaClipboardCheck />
                              ) : (
                                <FaLock />
                              )}
                            </div>

                            <div className="course-content-card-info">
                              <h3>
                                {lesson.homeworkTitle ||
                                  "واجب المحاضرة"}
                              </h3>

                              <p>
                                {!unlocked
                                  ? "المحاضرة مقفولة"
                                  : isFirstSecondLesson &&
                                      !isFirstLecture1ExamCompleted
                                    ? "سلّم الامتحان أولًا ثم شاهد 30% من فيديو الشرح"
                                    : isSecondSecondLesson &&
                                        !isSecondLecture1ExamCompleted
                                      ? "سلّم الامتحان أولًا ثم شاهد 30% من فيديو الشرح"
                                      : isThirdSecondLesson &&
                                          !isThirdLecture1ExamCompleted
                                        ? "سلّم الامتحان أولًا ثم شاهد 30% من فيديو الشرح"
                                        : isThirdThirdLesson &&
                                            !isThirdLecture2ExamCompleted
                                          ? "سلّم الامتحان أولًا ثم شاهد 30% من فيديو الشرح"
                                          : isThirdFourthLesson &&
                                              !isThirdLecture3ExamCompleted
                                            ? "سلّم الامتحان أولًا ثم شاهد 30% من فيديو الشرح"
                                            : !watched
                                              ? "يفتح بعد مشاهدة 30% من فيديو الشرح"
                                              : homeworkSubmitted
                                                ? "تم تسليم الواجب"
                                                : "اضغط لبدء الواجب"}
                              </p>
                            </div>

                            {homeworkSubmitted && (
                              <FaCheckCircle className="course-content-completed-icon" />
                            )}
                          </button>
                        )}

                        {/* =====================================
                            فيديو حل الواجب
                            بعد تسليم الواجب
                        ===================================== */}

                        {hasHomeworkSolution &&
                          !hasDirectHomeworkVideo && (
                          <button
                            type="button"
                            className={`course-content-card video-card ${
                              canOpenVideo &&
                              homeworkSubmitted
                                ? ""
                                : "locked"
                            }`}
                            disabled={
                              !canOpenVideo ||
                              !homeworkSubmitted
                            }
                            onClick={() =>
                              onOpenHomeworkSolution?.(
                                lesson,
                                homeworkSolutionUrl
                              )
                            }
                          >
                            <div className="course-content-card-icon">
                              {canOpenVideo &&
                              homeworkSubmitted ? (
                                <FaPlay />
                              ) : (
                                <FaLock />
                              )}
                            </div>

                            <div className="course-content-card-info">
                              <h3>
                                {lesson.homeworkSolutionTitle ||
                                  "فيديو حل الواجب"}
                              </h3>

                              <p>
                                {!unlocked
                                  ? "المحاضرة مقفولة"
                                  : isFirstSecondLesson &&
                                      !isFirstLecture1ExamCompleted
                                    ? "سلّم الامتحان أولًا"
                                    : isSecondSecondLesson &&
                                        !isSecondLecture1ExamCompleted
                                      ? "سلّم الامتحان أولًا"
                                      : isThirdSecondLesson &&
                                          !isThirdLecture1ExamCompleted
                                        ? "سلّم الامتحان أولًا"
                                        : isThirdThirdLesson &&
                                            !isThirdLecture2ExamCompleted
                                          ? "سلّم الامتحان أولًا"
                                          : isThirdFourthLesson &&
                                              !isThirdLecture3ExamCompleted
                                            ? "سلّم الامتحان أولًا"
                                            : !homeworkSubmitted
                                              ? "سلّم الواجب أولًا لفتح فيديو الحل"
                                              : "اضغط لمشاهدة فيديو حل الواجب"}
                              </p>
                            </div>
                          </button>
                        )}

                        {/* =====================================
                            الامتحان الأول العادي
                        ===================================== */}

                        {hasExam1 &&
                          !isSecondSeventhLesson &&
                          !isSecondEighthLesson &&
                          !isSecondNinthLesson &&
                          !isSecondTenthLesson &&
                          !isSecondEleventhLesson &&
                          !isSecondTwelfthLesson &&
                          !isSecondThirteenthLesson &&
                          !hideExam1InSourceLesson &&
                          !isFirstSixthLesson &&
                          !isFirstSeventhLesson &&
                          !isFirstEighthLesson &&
                          !isFirstFinalRevisionLecture2 &&
                          !isSecondFifthLesson &&
                          !isSecondSixthLesson &&
                          !showFirstSecondaryExamBeforeFourthLesson && (
                            <button
                              type="button"
                              className={`course-content-card exam-card ${
                                unlocked &&
                                watched
                                  ? "available"
                                  : "locked"
                              }`}
                              disabled={
                                !unlocked ||
                                !watched
                              }
                              onClick={() =>
                                onOpenExam?.(
                                  lesson,
                                  lesson.exam1Key ||
                                    "exam1"
                                )
                              }
                            >
                              <div className="course-content-card-icon">
                                {unlocked &&
                                watched ? (
                                  <FaClipboardCheck />
                                ) : (
                                  <FaLock />
                                )}
                              </div>

                              <div className="course-content-card-info">
                                <h3>
                                  {lesson.exam1Title ||
                                    "الامتحان الأول"}
                                </h3>

                                <p>
                                  {!unlocked
                                    ? "فعّل المحاضرة أولًا"
                                    : watched
                                      ? "اضغط لفتح الامتحان"
                                      : "شاهد 30% من الفيديو أولًا"}
                                </p>
                              </div>
                            </button>
                          )}

                        {/* =========================
                            الامتحان الثاني القديم
                        ========================= */}

                        {hasExam2 && !isFirstSixthLesson && !isFirstSeventhLesson && !isFirstEighthLesson && !isSecondFifthLesson && !isSecondSixthLesson && (
                          <button
                            type="button"
                            className={`course-content-card exam-card ${
                              unlocked &&
                              watched
                                ? "available"
                                : "locked"
                            }`}
                            disabled={
                              !unlocked ||
                              !watched
                            }
                            onClick={() =>
                              onOpenExam?.(
                                lesson,
                                lesson.exam2Key ||
                                  "exam2"
                              )
                            }
                          >
                            <div className="course-content-card-icon">
                              {unlocked &&
                              watched ? (
                                <FaClipboardCheck />
                              ) : (
                                <FaLock />
                              )}
                            </div>

                            <div className="course-content-card-info">
                              <h3>
                                {lesson.exam2Title ||
                                  "الامتحان الثاني"}
                              </h3>

                              <p>
                                {!unlocked
                                  ? "فعّل المحاضرة أولًا"
                                  : watched
                                    ? "ابدأ الامتحان الثاني"
                                    : "شاهد 30% من الفيديو أولًا"}
                              </p>
                            </div>
                          </button>
                        )}
                      </div>

                      {/* =========================
                          لا يوجد محتوى
                      ========================= */}

                      {!hasVideo &&
                        !hasPdf &&
                        !hasHomework &&
                        !hasDirectHomeworkVideo &&
                        !hasHomeworkSolution &&
                        !hasExam1 &&
                        (!hasExam2 || isFirstSixthLesson) &&
                        !showFirstSecondaryExamBeforeSecondLesson &&
                        !showSecondSecondaryExamBeforeSecondLesson &&
                        !showSecondSecondaryExamBeforeThirdLesson &&
                        !showFirstExamBeforeSecondLesson &&
                        !showSecondExamBeforeThirdLesson &&
                        !showThirdExamBeforeFourthLesson &&
                        !showFourthExamBeforeFifthLesson &&
                        !showFirstSecondaryExamBeforeThirdLesson &&
                        !showSecondSecondaryExamBeforeFourthLesson &&
                        !showThirdExamBeforeSixthLesson && (
                          <div
                            style={{
                              padding:
                                "20px",

                              borderRadius:
                                "14px",

                              background:
                                "#f7f1e8",

                              textAlign:
                                "center",

                              color:
                                "#6f4930",

                              fontWeight:
                                "bold",
                            }}
                          >
                            لم يتم إضافة
                            محتوى لهذه
                            المحاضرة حتى
                            الآن.
                          </div>
                        )}
                    </div>
                  )}
                  </div>
                </div>
              );
            }
          )}
        </div>
      )}

    </section>
  );
}

export default CourseContent;