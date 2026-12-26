import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import YouTube from "react-youtube";

import {
  collection,
  doc,
  onSnapshot,
  runTransaction,
  setDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";

import { auth, db } from "./firebase";

import {
  FaBookOpen,
  FaGraduationCap,
  FaPlay,
  FaFilePdf,
  FaWhatsapp,
  FaArrowRight,
  FaClipboardCheck,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";

import CourseContent from "./CourseContent";
import Exam from "./Exam";
import useVideoWatchTracking from "./useVideoWatchTracking";
import examsData from "./examData";
import homeworkData from "./homeworkData";
import courseHomeworkData from "./courseHomeworkData";

/* الصور القديمة */
import secondFreeCourse from "./assets/second-free-course.jpeg";
import secondCourse2 from "./assets/second-course-2.jpeg";
import thirdFreeCourse from "./assets/third-free-course.jpeg";
import thirdCourse2 from "./assets/third-course-2.jpeg";

/* صورة المحاضرة التمهيدية المجانية الجديدة */
import secondTmhede from "./assets/second-tmhede.jpeg";

/* صور الكورسات المدفوعة */
import firstMonthCourse from "./assets/first-month.jpeg";
import firstMonth2Course from "./assets/first-2month.jpeg";
import firstTermCourse from "./assets/first-term.jpeg";
import secondMonthCourse from "./assets/second-month.jpeg";
import secondMonth2Course from "./assets/second-2month.jpeg";
import secondTermCourse from "./assets/second-term.jpeg";
import secondTerm2Course from "./assets/second-term2.jpeg";
import thirdMonthCourse from "./assets/third-month.jpeg";
import thirdMonth2Course from "./assets/coursemonth2.jpeg";
import thirdTermCourse from "./assets/third-term.jpeg";
import thirdMonth3Course from "./assets/third-month-3.jpeg";
import thirdMonth4Course from "./assets/fourth-month-3.jpeg";
import firstMonth3Course from "./assets/third-month-1.jpeg";
import firstFinalRevisionCourse from "./assets/final-revision-1.jpeg";
import secondMonth3Course from "./assets/third-month-2.jpeg";
import secondMonth4Course from "./assets/fourth-month2.jpeg";

import "./AllCourses.css";
import "./Exam.css";

const REQUIRED_WATCH_PERCENT = 30;

/*
  ============================
  AI GRADER
  أي سؤال مقالي في واجبات الكورسات
  يتم تصحيحه من خلال الـ AI
  ============================
*/

const AI_GRADER_URL =
  "https://dars-khososy-ai-grader.mohamedbosy001.workers.dev/";

const FIRST_SECONDARY_COURSE_IDS = new Set([
  "first-month-course",
  "first-month-2-course",
  "first-term-course",
]);

const SECOND_SECONDARY_COURSE_IDS = new Set([
  "second-month-course",
  "second-month-2-course",
  "second-month-4-course",
  "second-term-course",
]);

const THIRD_SECONDARY_COURSE_IDS = new Set([
  "third-month-course",
  "third-month-2-course",
  "third-month-3-course",
  "third-month-4-course",
  "third-term-course",
]);

/*
  ============================
  امتحانات أولى ثانوي
  ============================
*/

const FIRST_LECTURE_1_EXAM_KEY =
  "firstLecture1Exam";

const FIRST_LECTURE_1_EXAM_ID =
  "first-lecture-1-exam";
const FIRST_LECTURE_2_EXAM_KEY = "firstLecture2Exam";
const FIRST_LECTURE_2_EXAM_ID = "first-lecture-2-exam";
const FIRST_LECTURE_4_EXAM_ID = "first-lecture-4-exam";
const FIRST_LECTURE_5_EXAM_KEY = "firstLecture5Exam";
const FIRST_LECTURE_5_EXAM_ID = "first-lecture-5-exam";
const FIRST_LECTURE_6_EXAM_KEY = "firstLecture6Exam";
const FIRST_LECTURE_6_EXAM_ID = "first-lecture-6-exam";
const FIRST_LECTURE_7_EXAM_KEY = "firstLecture7Exam";
const FIRST_LECTURE_7_EXAM_ID = "first-lecture-7-exam";
const FIRST_LECTURE_8_EXAM_KEY = "firstLecture8Exam";
const FIRST_LECTURE_8_EXAM_ID = "first-lecture-8-exam";
const FIRST_FINAL_REVISION_LECTURE_2_EXAM_KEY = "firstFinalRevisionLecture2Exam";
const FIRST_FINAL_REVISION_LECTURE_2_EXAM_ID = "first-final-revision-lecture-2-exam";

/*
  ============================
  امتحانات تانية ثانوي
  ============================
*/

const SECOND_LECTURE_1_EXAM_KEY =
  "secondLecture1Exam";

const SECOND_LECTURE_1_EXAM_ID =
  "second-lecture-1-exam";

const SECOND_LECTURE_2_EXAM_KEY =
  "secondLecture2Exam";

const SECOND_LECTURE_2_EXAM_ID =
  "second-lecture-2-exam";
const SECOND_LECTURE_3_EXAM_KEY = "secondLecture3Exam";
const SECOND_LECTURE_3_EXAM_ID = "second-lecture-3-exam";
const SECOND_LECTURE_4_EXAM_KEY = "secondLecture4Exam";
const SECOND_LECTURE_4_EXAM_ID = "second-lecture-4-exam";
const SECOND_LECTURE_7_EXAM_KEY = "secondLecture7Exam";
const SECOND_LECTURE_7_EXAM_ID = "second-lecture-7-exam";
const SECOND_LECTURE_8_EXAM_KEY = "secondLecture8Exam";
const SECOND_LECTURE_8_EXAM_ID = "second-lecture-8-exam";
const SECOND_LECTURE_9_EXAM_KEY = "secondLecture9Exam";
const SECOND_LECTURE_9_EXAM_ID = "second-lecture-9-exam";
const SECOND_LECTURE_10_EXAM_KEY = "secondLecture10Exam";
const SECOND_LECTURE_10_EXAM_ID = "second-lecture-10-exam";
const SECOND_LECTURE_11_EXAM_KEY = "secondLecture11Exam";
const SECOND_LECTURE_11_EXAM_ID = "second-lecture-11-exam";
const SECOND_LECTURE_12_EXAM_KEY = "secondLecture12Exam";
const SECOND_LECTURE_12_EXAM_ID = "second-lecture-12-exam";
const SECOND_LECTURE_13_EXAM_KEY = "secondLecture13Exam";
const SECOND_LECTURE_13_EXAM_ID = "second-lecture-13-exam";

/*
  ============================
  امتحانات تالتة ثانوي
  ============================
*/

const THIRD_LECTURE_1_EXAM_KEY =
  "thirdLecture1Exam";

const THIRD_LECTURE_1_EXAM_ID =
  "third-lecture-1-exam";

const THIRD_LECTURE_2_EXAM_KEY =
  "thirdLecture2Exam";

const THIRD_LECTURE_2_EXAM_ID =
  "third-lecture-2-exam";

const THIRD_LECTURE_3_EXAM_KEY =
  "thirdLecture3Exam";

const THIRD_LECTURE_3_EXAM_ID =
  "third-lecture-3-exam";

const THIRD_LECTURE_4_EXAM_KEY =
  "thirdLecture4Exam";

const THIRD_LECTURE_4_EXAM_ID =
  "third-lecture-4-exam";
const THIRD_LECTURE_5_EXAM_KEY = "thirdLecture5Exam";
const THIRD_LECTURE_5_EXAM_ID = "third-lecture-5-exam";
const THIRD_LECTURE_8_EXAM_KEY = "thirdLecture8Exam";
const THIRD_LECTURE_8_EXAM_ID = "third-lecture-8-exam";
const THIRD_LECTURE_9_EXAM_KEY = "thirdLecture9Exam";
const THIRD_LECTURE_9_EXAM_ID = "third-lecture-9-exam";
const THIRD_LECTURE_11_EXAM_KEY = "thirdLecture11Exam";
const THIRD_LECTURE_11_EXAM_ID = "third-lecture-11-exam";
const THIRD_LECTURE_12_EXAM_KEY = "thirdLecture12Exam";
const THIRD_LECTURE_12_EXAM_ID = "third-lecture-12-exam";
const THIRD_LECTURE_13_EXAM_KEY = "thirdLecture13Exam";
const THIRD_LECTURE_13_EXAM_ID = "third-lecture-13-exam";
const THIRD_LECTURE_14_EXAM_KEY = "thirdLecture14Exam";
const THIRD_LECTURE_14_EXAM_ID = "third-lecture-14-exam";

/*
  الكورسات المجانية القديمة تظل موجودة في الكود/Firestore
  ولكن لا تظهر للطلاب على المنصة.
*/
const HIDDEN_LEGACY_FREE_COURSE_IDS =
  new Set([
    "free-second-course",
    "second-course-2",
    "free-third-course",
    "third-course-2",
  ]);

/*
  الكورس المجاني الجديد للصف الثاني الثانوي.
*/
const SECOND_FREE_INTRO_COURSE = {
  id: "second-free-intro-course",

  title: "المحاضرة التمهيدية",

  grade: "الصف الثاني الثانوي",

  description:
    "المحاضرة التمهيدية في اللغة العربية للصف الثاني الثانوي.",

  price: 0,

  isFree: true,

  active: true,

  isPublished: true,

  status: "active",

  lessons: [
    {
      id: "lesson-1",

      title: "المحاضرة التمهيدية",

      description:
        "شاهد المحاضرة، وبعد مشاهدة 30% من الفيديو سيفتح الامتحان.",

      youtubeUrl:
        "https://www.youtube.com/watch?v=34F77pri94c",

      videoUrl:
        "https://www.youtube.com/watch?v=34F77pri94c",

      videoTitle:
        "فيديو المحاضرة التمهيدية",

      exam1: true,

      exam1Key:
        "secondFreeIntroExam",

      exam1Title:
        "امتحان المحاضرة التمهيدية",
    },
  ],
};

/*
  ============================
  أولى ثانوي
  ============================
*/

/*
  المحاضرة الأولى لأولى ثانوي.
  تظهر في كورس الشهر وكورس الترم.

  تم ربط امتحان المحاضرة الأولى بها
  حتى يكون شرط فتح المحاضرة الثانية.
*/
const FIRST_SECONDARY_FIRST_LECTURE = {
  id: "lesson-1",

  title:
    "المحاضرة الأولى",

  description:
    "شاهد فيديو المحاضرة، وبعد مشاهدة 30% افتح الامتحان.",

  youtubeUrl:
    "https://www.youtube.com/watch?v=V8B2_89UNIU",

  videoUrl:
    "https://www.youtube.com/watch?v=V8B2_89UNIU",

  videoTitle:
    "المحاضرة الأولى",

  exam1: true,

  exam1Key:
    FIRST_LECTURE_1_EXAM_KEY,

  exam1Title:
    "امتحان المحاضرة الأولى",

   
};

/*
  المحاضرة الثانية لأولى ثانوي.
  تظهر في كورس الشهر وكورس الترم.

  لا يفتح فيديو المحاضرة الثانية
  إلا بعد تسليم امتحان المحاضرة الأولى.
*/
const FIRST_SECONDARY_SECOND_LECTURE = {
  id: "lesson-2",

  title:
    "المحاضرة التانية التعبير الحقيقي والمجازي والتشبيه",

  description:
    "سلّم امتحان المحاضرة الأولى أولًا لفتح فيديو المحاضرة الثانية.",

  youtubeUrl:
    "https://www.youtube.com/watch?v=Unrg3mxyapc",

  videoUrl:
    "https://www.youtube.com/watch?v=Unrg3mxyapc",

  videoTitle:
    "المحاضرة التانية التعبير الحقيقي والمجازي والتشبيه",

  homeworkEnabled: true,

  homeworkVideoOnly: true,

  homeworkTitle:

    "واجب المحاضرة الثانية",

  homeworkVideoUrl:

    "https://www.youtube.com/watch?v=Y0OzJglU-BE",

  requiresPreviousExam: true,

  requiredExamId:

    FIRST_LECTURE_1_EXAM_ID,

  exam1: true,
  exam1Key: FIRST_LECTURE_2_EXAM_KEY,
  exam1Title: "امتحان المحاضرة الثانية",

    homeworkEnabled: true,

  homeworkVideoOnly: true,

  homeworkTitle:
    "واجب المحاضرة الثانية",

  homeworkVideoUrl:
    "https://www.youtube.com/watch?v=Y0OzJglU-BE",
};

const FIRST_SECONDARY_THIRD_LECTURE = {
  id: "lesson-3",
  title: "المحاضرة الثالثة - كان وأخواتها",
  description: "سلّم امتحان المحاضرة الثانية أولًا لفتح فيديو المحاضرة الثالثة.",
  youtubeUrl: "https://youtu.be/emRXibPGS4g",
  videoUrl: "https://youtu.be/emRXibPGS4g",
  videoTitle: "المحاضرة الثالثة - كان وأخواتها",
  requiresPreviousExam: true,
  requiredExamId: FIRST_LECTURE_2_EXAM_ID,
};

const FIRST_SECONDARY_FOURTH_LECTURE = {
  id: "lesson-4",
  title: "المحاضرة الرابعة - شرح النثر في العصر الجاهلي",
  description: "امتحان المحاضرة الرابعة أولًا، ثم شاهد شرح النثر في العصر الجاهلي.",
  youtubeUrl: "https://youtu.be/MZlDoGv6ciI",
  videoUrl: "https://youtu.be/MZlDoGv6ciI",
  videoTitle: "المحاضرة الرابعة - شرح النثر في العصر الجاهلي",
  exam1: true,
  exam1Key: "firstLecture4Exam",
  exam1Title: "امتحان قبل المحاضرة الرابعة",
  requiresPreviousExam: true,
  requiredExamId: FIRST_LECTURE_4_EXAM_ID,
};

const FIRST_SECONDARY_FIFTH_LECTURE = {
  id: "lesson-5",
  title: "المحاضرة الخامسة - كاد وأخواتها نحو",
  description: "سلّم امتحان المحاضرة الخامسة أولًا، وبعد التسليم سيفتح فيديو الشرح.",
  youtubeUrl: "https://youtu.be/1VqGq2E7r9Y",
  videoUrl: "https://youtu.be/1VqGq2E7r9Y",
  videoTitle: "المحاضرة الخامسة - كاد وأخواتها نحو",
  exam1: true,
  exam1Key: FIRST_LECTURE_5_EXAM_KEY,
  exam1Title: "امتحان قبل المحاضرة الخامسة",
  courseLectureKey: "first-secondary-lecture-5",
};

const FIRST_SECONDARY_SIXTH_LECTURE = {
  id: "lesson-6",
  title: "المحاضرة السادسة الأدب في عصر صدر الإسلام وحل تدريبات الدرس",
  description: "سلّم امتحان ما قبل المحاضرة السادسة أولًا، وبعد التسليم فقط سيفتح فيديو الشرح.",
  youtubeUrl: "https://youtu.be/Pw5sHKPmpfA?si=2F_Ay3sAgF1R_cpj",
  videoUrl: "https://youtu.be/Pw5sHKPmpfA?si=2F_Ay3sAgF1R_cpj",
  videoTitle: "المحاضرة السادسة الأدب في عصر صدر الإسلام وحل تدريبات الدرس",
  exam1: true,
  exam1Key: FIRST_LECTURE_6_EXAM_KEY,
  exam1Title: "امتحان قبل المحاضرة السادسة",
  courseLectureKey: "first-secondary-lecture-6",
  requiresPreviousExam: true,
  requiredExamId: FIRST_LECTURE_6_EXAM_ID,
};

const FIRST_SECONDARY_SEVENTH_LECTURE = {
  id: "lesson-7",
  title: "المحاضرة السابعة شرح اسم الفاعل وصيغة المبالغة وحل تدريبات",
  description: "سلّم امتحان المحاضرة السابعة أولًا، وبعد التسليم فقط سيفتح فيديو الشرح.",
  youtubeUrl: "https://youtu.be/ttTYGf_upxs?si=sqxDewZHk5TrpA_p",
  videoUrl: "https://youtu.be/ttTYGf_upxs?si=sqxDewZHk5TrpA_p",
  videoTitle: "المحاضرة السابعة شرح اسم الفاعل وصيغة المبالغة وحل تدريبات",
  exam1: true,
  exam1Key: FIRST_LECTURE_7_EXAM_KEY,
  exam1Title: "امتحان المحاضرة السابعة",
  courseLectureKey: "first-secondary-lecture-7",
  requiresPreviousExam: true,
  requiredExamId: FIRST_LECTURE_7_EXAM_ID,
};

const FIRST_SECONDARY_EIGHTH_LECTURE = {
  id: "lesson-8",
  title: "المحاضرة الثامنة شرح الاستعارة فرع البلاغة",
  description: "سلّم امتحان المحاضرة الثامنة أولًا، وبعد التسليم فقط سيفتح فيديو الشرح.",
  youtubeUrl: "https://youtu.be/I1vg2AN6a1s",
  videoUrl: "https://youtu.be/I1vg2AN6a1s",
  videoTitle: "المحاضرة الثامنة شرح الاستعارة فرع البلاغة",
  exam1: true,
  exam1Key: FIRST_LECTURE_8_EXAM_KEY,
  exam1Title: "امتحان المحاضرة الثامنة",
  courseLectureKey: "first-secondary-lecture-8",
  requiresPreviousExam: true,
  requiredExamId: FIRST_LECTURE_8_EXAM_ID,
};

const FIRST_SECONDARY_NINTH_LECTURE = {
  id: "lesson-9",
  title: "المحاضرة التاسعة شرح المحسنات البديعية وحل تدريبات عليها",
  description: "",
  youtubeUrl: "https://youtu.be/qp6YYG6eWJQ?si=tYC9xQQsHw7aGRpH",
  videoUrl: "https://youtu.be/qp6YYG6eWJQ?si=tYC9xQQsHw7aGRpH",
  videoTitle: "المحاضرة التاسعة شرح المحسنات البديعية وحل تدريبات عليها",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: false,
  homeworkKey: "",
  courseLectureKey: "first-secondary-lecture-9",
};

const FIRST_SECONDARY_TENTH_LECTURE = {
  id: "lesson-10",
  title: "المحاضرة العاشرة اسم المفعول وحل تدريبات",
  description: "",
  youtubeUrl: "https://youtu.be/D51WarSOKfo?si=YmJDn2avJw7ltP5d",
  videoUrl: "https://youtu.be/D51WarSOKfo?si=YmJDn2avJw7ltP5d",
  videoTitle: "المحاضرة العاشرة اسم المفعول وحل تدريبات",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: false,
  homeworkKey: "",
  courseLectureKey: "first-secondary-lecture-10",
};

/*
  المراجعة النهائية - أولى ثانوي
  المحاضرة الأولى (شرح الأدب كاملًا) + فيديو الواجب بعد مشاهدة 30%
*/

const FIRST_FINAL_REVISION_LECTURE_1 = {
  id: "final-revision-lecture-1",
  title: "المحاضرة الأولى كورس المراجعات النهائية شرح الأدب كاملاً",
  description: "شاهد 30% من المحاضرة ليفتح فيديو الواجب.",
  youtubeUrl: "https://youtube.com/watch?v=nCgP-mjcABg&si=IX2Mr3o-BLIPmBRs",
  videoUrl: "https://youtube.com/watch?v=nCgP-mjcABg&si=IX2Mr3o-BLIPmBRs",
  videoTitle: "المحاضرة الأولى كورس المراجعات النهائية شرح الأدب كاملاً",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: true,
  homeworkVideoOnly: true,
  homeworkTitle: "واجب المحاضرة الأولى مكثف الأدب كامل + امتحان بالمواصفات الجديدة",
  homeworkVideoUrl: "https://youtu.be/zBDHvFA_5JI?si=GJEm5sxv4LQk4sZP",
  courseLectureKey: "first-final-revision-lecture-1",
};

const FIRST_FINAL_REVISION_LECTURE_2 = {
  id: "final-revision-lecture-2",
  title: "المحاضرة الثانية كورس المراجعة النهائية شرح البلاغة بالكامل",
  description: "سلّم امتحان المحاضرة الثانية أولًا لفتح فيديو المحاضرة، وبعد مشاهدة 30% يفتح فيديو الواجب.",
  youtubeUrl: "https://youtu.be/0S56G-Ar914?si=E0c2tfF1MVxWhBPD",
  videoUrl: "https://youtu.be/0S56G-Ar914?si=E0c2tfF1MVxWhBPD",
  videoTitle: "المحاضرة الثانية كورس المراجعة النهائية شرح البلاغة بالكامل",
  exam1: true,
  exam1Key: FIRST_FINAL_REVISION_LECTURE_2_EXAM_KEY,
  exam1Title: "امتحان المحاضرة الثانية",
  requiresPreviousExam: true,
  requiredExamId: FIRST_FINAL_REVISION_LECTURE_2_EXAM_ID,
  homeworkEnabled: true,
  homeworkVideoOnly: true,
  homeworkTitle: "واجب المحاضرة الثانية في المراجعات النهائية البلاغة",
  homeworkVideoUrl: "https://youtu.be/S6JGgNIi2sQ?si=oJyHbDL-OmleJON4",
  courseLectureKey: "first-final-revision-lecture-2",
};

/*
  مراجعة شهر نوفمبر - أولى ثانوي
  فيديو المراجعة، وتحته مباشرة الملزمة (ملف PDF)
*/

const FIRST_NOVEMBER_REVIEW_VIDEO = {
  id: "first-november-review-video",
  title: "فيديو مراجعة شهر نوفمبر 1ث",
  description: "",
  youtubeUrl: "https://youtu.be/6g8apLesWzU",
  videoUrl: "https://youtu.be/6g8apLesWzU",
  videoTitle: "فيديو مراجعة شهر نوفمبر 1ث",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: false,
  homeworkKey: "",
  courseLectureKey: "first-november-review-video",
};

const FIRST_NOVEMBER_REVIEW_BOOKLET = {
  id: "first-november-review-booklet",
  title: "ملزمة مراجعة الشهر 1ث",
  description: "",
  youtubeUrl: "",
  videoUrl: "",
  pdfUrl: "/booklets/first-month-1-review-booklet.pdf",
  pdfTitle: "ملزمة مراجعة الشهر 1ث",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: false,
  homeworkKey: "",
  courseLectureKey: "first-november-review-booklet",
};

/*
  ============================
  تانية ثانوي
  ============================
*/

/*
  المحاضرة الأولى لتانية ثانوي.
  تظهر في كورس الشهر وكورس الترم.

  بعد مشاهدة 30% يفتح فيديو الواجب
  مباشرة بدون أسئلة أو تسليم.
*/
const SECOND_SECONDARY_FIRST_LECTURE = {
  id: "lesson-1",

  title:
    "الوحدة الأولى - الدرس الأول: العلم بين القانون والضمير",

  description:
    "شاهد 30% من المحاضرة لفتح فيديو الواجب.",

  youtubeUrl:
    "https://www.youtube.com/watch?v=X9IadknJZ_Y",

  videoUrl:
    "https://www.youtube.com/watch?v=X9IadknJZ_Y",

  videoTitle:
    "الوحدة الأولى - الدرس الأول: العلم بين القانون والضمير",

  homeworkEnabled: true,

  homeworkVideoOnly: true,

  homeworkTitle:
    "فيديو الواجب",

  homeworkVideoUrl:
    "https://www.youtube.com/watch?v=zZrN1lDZGJw",

  exam1: true,

  exam1Key:
    SECOND_LECTURE_1_EXAM_KEY,

  exam1Title:
    "امتحان المحاضرة الأولى",
};

/*
  المحاضرة الثانية لتانية ثانوي.
  يظهر امتحان المحاضرة الأولى قبلها،
  وبعد تسليم الامتحان يفتح الفيديو.
  وبعد مشاهدة 30% يفتح فيديو الواجب مباشرة.
*/
const SECOND_SECONDARY_SECOND_LECTURE = {
  id: "lesson-2",

  title:
    "المحاضرة الثانية",

  description:
    "سلّم امتحان المحاضرة الأولى أولًا لفتح فيديو المحاضرة الثانية، وبعد مشاهدة 30% يفتح فيديو الواجب.",

  youtubeUrl:
    "https://www.youtube.com/watch?v=hssp1dH9-B0",

  videoUrl:
    "https://www.youtube.com/watch?v=hssp1dH9-B0",

  videoTitle:
    "المحاضرة الثانية",

  homeworkEnabled: true,

  homeworkVideoOnly: true,

  homeworkTitle:
    "فيديو الواجب",

  homeworkVideoUrl:
    "https://www.youtube.com/watch?v=Fn33EArELH4",

  requiresPreviousExam: true,

  requiredExamId:
    SECOND_LECTURE_1_EXAM_ID,

  exam1: true,

  exam1Key:
    SECOND_LECTURE_2_EXAM_KEY,

  exam1Title:
    "امتحان المحاضرة الثانية",
};

const SECOND_SECONDARY_THIRD_LECTURE = {
  id: "lesson-3",
  title: "المحاضرة الثالثة",
  description:
    "سلّم امتحان المحاضرة الثانية أولًا لفتح فيديو المحاضرة الثالثة، وبعد مشاهدة 30% يفتح فيديو الواجب.",
  youtubeUrl:
    "https://www.youtube.com/watch?v=ajo_pyupiFQ",
  videoUrl:
    "https://www.youtube.com/watch?v=ajo_pyupiFQ",
  videoTitle: "المحاضرة الثالثة",
  homeworkEnabled: true,
  homeworkVideoOnly: true,
  homeworkTitle: "فيديو الواجب",
  homeworkVideoUrl:
    "https://youtu.be/2yjNltfldpc?si=kcJnE82KNh1wW1aC",
  requiresPreviousExam: true,
  requiredExamId:
    SECOND_LECTURE_2_EXAM_ID,
  exam1: true,
  exam1Key: SECOND_LECTURE_3_EXAM_KEY,
  exam1Title: "امتحان المحاضرة الثالثة",
};

const SECOND_SECONDARY_FOURTH_LECTURE = {
  id: "lesson-4",
  title: "المحاضرة الرابعة - شرح نص الخلق جوهر الفضيلة",
  description: "سلّم امتحان المحاضرة الثالثة أولًا لفتح فيديو المحاضرة الرابعة، وبعد مشاهدة 30% يفتح الواجب.",
  youtubeUrl: "https://www.youtube.com/watch?v=hpCLrQz3wN0",
  videoUrl: "https://www.youtube.com/watch?v=hpCLrQz3wN0",
  videoTitle: "المحاضرة الرابعة - شرح نص الخلق جوهر الفضيلة",
  homeworkEnabled: true,
  homeworkVideoOnly: true,
  homeworkTitle: "فيديو واجب المحاضرة الرابعة",
  homeworkVideoUrl: "https://www.youtube.com/watch?v=reqBg9w_j5E",
  requiresPreviousExam: true,
  requiredExamId: SECOND_LECTURE_3_EXAM_ID,
};

const SECOND_SECONDARY_FIFTH_LECTURE = {
  id: "lesson-5",
  title: "المحاضرة الخامسة - شرح نص العلم نور والفقرة القصيرة وحل تدريبات",
  description: "تُفتح لطلاب الأونلاين بعد تسليم الامتحان الشامل. طلاب السنتر يمكنهم فتحها بالتفعيل المعتاد.",
  youtubeUrl: "https://youtu.be/1rK4t7ufdHM?si=Ojk6k_AJvUfPEOoM",
  videoUrl: "https://youtu.be/1rK4t7ufdHM?si=Ojk6k_AJvUfPEOoM",
  videoTitle: "المحاضرة الخامسة - شرح نص العلم نور والفقرة القصيرة وحل تدريبات",
  exam1: true,
  exam1Key: SECOND_LECTURE_4_EXAM_KEY,
  exam1Title: "امتحان قبل المحاضرة الخامسة",
  requiresPreviousExam: true,
  requiredExamId: "secondMonthComprehensiveExam",
  courseLectureKey: "second-secondary-lecture-5",
};

const SECOND_SECONDARY_SIXTH_LECTURE = {
  id: "lesson-6",
  title: "المحاضرة السادسة - شرح همزة القطع وألف الوصل والتاء المربوطة والهاء المربوطة وقصة عودة الروح وحل تدريبات",
  description: "تُفتح لطلاب الأونلاين بعد تسليم الامتحان الشامل. طلاب السنتر يمكنهم فتحها بالتفعيل المعتاد.",
  youtubeUrl: "https://youtu.be/FDGOYdAZNqo?si=vwxZcZ_q1SjlY5Jo",
  videoUrl: "https://youtu.be/FDGOYdAZNqo?si=vwxZcZ_q1SjlY5Jo",
  videoTitle: "المحاضرة السادسة - شرح همزة القطع وألف الوصل والتاء المربوطة والهاء المربوطة وقصة عودة الروح وحل تدريبات",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  requiresPreviousExam: true,
  requiredExamId: "secondMonthComprehensiveExam",
  courseLectureKey: "second-secondary-lecture-6",
};

const SECOND_SECONDARY_SEVENTH_LECTURE = {
  id: "lesson-7",
  title: "المحاضرة السابعة الوحدة التانية درس التقنية وصناعة الرأي قراءة",
  description: "سلّم امتحان ما قبل المحاضرة السابعة أولًا لفتح فيديو المحاضرة، وبعد مشاهدة 30% يفتح فيديو الواجب.",
  youtubeUrl: "https://youtu.be/FrDVA1VWtDY",
  videoUrl: "https://youtu.be/FrDVA1VWtDY",
  videoTitle: "المحاضرة السابعة الوحدة التانية درس التقنية وصناعة الرأي قراءة",
  exam1: true,
  exam1Key: SECOND_LECTURE_7_EXAM_KEY,
  exam1Title: "امتحان قبل المحاضرة السابعة",
  requiresPreviousExam: true,
  requiredExamId: SECOND_LECTURE_7_EXAM_ID,
  homeworkEnabled: true,
  homeworkVideoOnly: true,
  homeworkTitle: "فيديو واجب المحاضرة السابعة",
  homeworkVideoUrl: "https://youtu.be/8j4LD4w9npk",
  courseLectureKey: "second-secondary-lecture-7",
};

const SECOND_SECONDARY_EIGHTH_LECTURE = {
  id: "lesson-8",
  title: "المحاضرة الثامنة شرح نص بين الذوق والعقل",
  description: "سلّم امتحان ما قبل المحاضرة الثامنة أولًا لفتح فيديو المحاضرة، وبعد مشاهدة 30% يفتح فيديو الواجب.",
  youtubeUrl: "https://youtu.be/7cjx3yIyOEM?si=1P56l-81EvUEA80m",
  videoUrl: "https://youtu.be/7cjx3yIyOEM?si=1P56l-81EvUEA80m",
  videoTitle: "المحاضرة الثامنة شرح نص بين الذوق والعقل",
  exam1: true,
  exam1Key: SECOND_LECTURE_8_EXAM_KEY,
  exam1Title: "امتحان قبل المحاضرة الثامنة",
  requiresPreviousExam: true,
  requiredExamId: SECOND_LECTURE_8_EXAM_ID,
  homeworkEnabled: true,
  homeworkVideoOnly: true,
  homeworkTitle: "واجب بين الذوق والعقل",
  homeworkVideoUrl: "https://youtu.be/U1KHouneduU?si=beIrez25hVEYZYL4",
  courseLectureKey: "second-secondary-lecture-8",
};

const SECOND_SECONDARY_NINTH_LECTURE = {
  id: "lesson-9",
  title: "المحاضرة التاسعة شرح نص أثر الكلمة وحفظ اللسان",
  description: "سلّم امتحان المحاضرة التاسعة أولًا لفتح فيديو المحاضرة.",
  youtubeUrl: "https://youtu.be/NxOnGN1KVFg",
  videoUrl: "https://youtu.be/NxOnGN1KVFg",
  videoTitle: "المحاضرة التاسعة شرح نص أثر الكلمة وحفظ اللسان",
  exam1: true,
  exam1Key: SECOND_LECTURE_9_EXAM_KEY,
  exam1Title: "امتحان المحاضرة التاسعة",
  requiresPreviousExam: true,
  requiredExamId: SECOND_LECTURE_9_EXAM_ID,
  courseLectureKey: "second-secondary-lecture-9",
};

const SECOND_SECONDARY_TENTH_LECTURE = {
  id: "lesson-10",
  title: "المحاضرة العاشرة شرح الإيجاز والإطناب",
  description: "سلّم امتحان المحاضرة العاشرة أولًا لفتح فيديو المحاضرة.",
  youtubeUrl: "https://youtu.be/rnZZYq5dHfU",
  videoUrl: "https://youtu.be/rnZZYq5dHfU",
  videoTitle: "المحاضرة العاشرة شرح الإيجاز والإطناب",
  exam1: true,
  exam1Key: SECOND_LECTURE_10_EXAM_KEY,
  exam1Title: "امتحان المحاضرة العاشرة",
  requiresPreviousExam: true,
  requiredExamId: SECOND_LECTURE_10_EXAM_ID,
  courseLectureKey: "second-secondary-lecture-10",
};

const SECOND_SECONDARY_ELEVENTH_LECTURE = {
  id: "lesson-11",
  title: "المحاضرة الحادية عشر شرح درس النعت الوحدة الثالثة",
  description: "سلّم امتحان المحاضرة الحادية عشر أولًا لفتح فيديو المحاضرة، وبعد مشاهدة 30% يفتح فيديو الواجب.",
  youtubeUrl: "https://youtu.be/30cb3MnZv_A?si=LmZWnkCR9RDiPVD-",
  videoUrl: "https://youtu.be/30cb3MnZv_A?si=LmZWnkCR9RDiPVD-",
  videoTitle: "المحاضرة الحادية عشر شرح درس النعت الوحدة الثالثة",
  exam1: true,
  exam1Key: SECOND_LECTURE_11_EXAM_KEY,
  exam1Title: "امتحان المحاضرة الحادية عشر",
  requiresPreviousExam: true,
  requiredExamId: SECOND_LECTURE_11_EXAM_ID,
  homeworkEnabled: true,
  homeworkVideoOnly: true,
  homeworkTitle: "فيديو واجب المحاضرة الحادية عشر",
  homeworkVideoUrl: "https://youtu.be/mj3K9fMrmpE?si=DxSkKQjh99_fQcn5",
  courseLectureKey: "second-secondary-lecture-11",
};

const SECOND_SECONDARY_THIRTEENTH_LECTURE = {
  id: "lesson-13",
  title: "المحاضرة الثالثة عشرة درس حقوق الإنسان بين العالمية والخصوصية وقصة الأرض",
  description: "سلّم امتحان المحاضرة الثالثة عشرة أولًا لفتح فيديو المحاضرة، وبعد مشاهدة 30% يفتح فيديو الواجب.",
  youtubeUrl: "https://youtu.be/zMVvT2-5_B0",
  videoUrl: "https://youtu.be/zMVvT2-5_B0",
  videoTitle: "المحاضرة الثالثة عشرة درس حقوق الإنسان بين العالمية والخصوصية وقصة الأرض",
  exam1: true,
  exam1Key: SECOND_LECTURE_13_EXAM_KEY,
  exam1Title: "امتحان المحاضرة الثالثة عشرة",
  requiresPreviousExam: true,
  requiredExamId: SECOND_LECTURE_13_EXAM_ID,
  homeworkEnabled: true,
  homeworkVideoOnly: true,
  homeworkTitle: "فيديو واجب القراءة والنصوص وقصة الأرض وقصة كفاح طيبة والعطف",
  homeworkVideoUrl: "https://youtu.be/YAMVKfeo7r0?si=jYLvaR0gB3BCOQYg",
  courseLectureKey: "second-secondary-lecture-13",
};

const SECOND_SECONDARY_FOURTEENTH_LECTURE = {
  id: "lesson-14",
  title: "المحاضرة الرابعة عشرة شرح العطف",
  description: "بعد مشاهدة 30% من المحاضرة يفتح فيديو الواجب.",
  youtubeUrl: "https://youtu.be/tHsIPFXv-Io",
  videoUrl: "https://youtu.be/tHsIPFXv-Io",
  videoTitle: "المحاضرة الرابعة عشرة شرح العطف",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: true,
  homeworkVideoOnly: true,
  homeworkTitle: "فيديو واجب المحاضرة الرابعة عشرة شرح العطف",
  homeworkVideoUrl: "https://youtu.be/AxT7Rn7Z-5g",
  courseLectureKey: "second-secondary-lecture-14",
};

const SECOND_SECONDARY_TWELFTH_LECTURE = {
  id: "lesson-12",
  title: "المحاضرة الثانية عشرة البدل وقصة كفاح طيبة",
  description: "سلّم امتحان المحاضرة الثانية عشرة أولًا لفتح فيديو المحاضرة، وبعد مشاهدة 30% يفتح فيديو الواجب.",
  youtubeUrl: "https://youtu.be/NwXT_ThVP0U?si=X6-pVSnrvCRh0Hd6",
  videoUrl: "https://youtu.be/NwXT_ThVP0U?si=X6-pVSnrvCRh0Hd6",
  videoTitle: "المحاضرة الثانية عشرة البدل وقصة كفاح طيبة",
  exam1: true,
  exam1Key: SECOND_LECTURE_12_EXAM_KEY,
  exam1Title: "امتحان المحاضرة الثانية عشرة",
  requiresPreviousExam: true,
  requiredExamId: SECOND_LECTURE_12_EXAM_ID,
  homeworkEnabled: true,
  homeworkVideoOnly: true,
  homeworkTitle: "فيديو واجب المحاضرة الثانية عشرة البدل وقصة كفاح طيبة",
  homeworkVideoUrl: "https://youtu.be/Uybp9z2_Ge8?si=cTUE8fX6zF6BsRic",
  courseLectureKey: "second-secondary-lecture-12",
};

/*
  ============================
  تالتة ثانوي
  ============================
*/

/*
  المحاضرة الثانية لتالتة ثانوي.
*/
const THIRD_SECOND_LECTURE = {
  id: "lesson-2",

  title:
    "المحاضرة الثانية ( ادب الاحياء والبعث )",

  description:
    "شاهد 30% من المحاضرة لفتح الواجب، وبعد تسليم الواجب يفتح فيديو الحل.",

  youtubeUrl:
    "https://youtu.be/zLFTHNBX4qo",

  videoUrl:
    "https://youtu.be/zLFTHNBX4qo",

  videoTitle:
    "المحاضرة الثانية ( ادب الاحياء والبعث )",

  homeworkEnabled: true,

  homeworkKey:
    "thirdLecture2Homework",

  homeworkTitle:
    "واجب المحاضرة الثانية",

  homeworkSolutionUrl:
    "https://youtu.be/6pv2Rb6UPr4",

  solutionVideoUrl:
    "https://youtu.be/6pv2Rb6UPr4",

  homeworkSolutionTitle:
    "حل واجب المحاضرة الثانية",

  requiresPreviousExam: true,

  requiredExamId:
    THIRD_LECTURE_1_EXAM_ID,
};

/*
  المحاضرة الثالثة لتالتة ثانوي.
*/
const THIRD_THIRD_LECTURE = {
  id: "lesson-3",

  title:
    "المحاضرة الثالثة",

  description:
    "سلّم امتحان المحاضرة الثانية أولًا لفتح فيديو المحاضرة، وشاهد 30% من المحاضرة لفتح الواجب، وبعد تسليم الواجب يفتح فيديو الحل.",

  youtubeUrl:
    "https://www.youtube.com/watch?v=XxJ-MBH9SLU",

  videoUrl:
    "https://www.youtube.com/watch?v=XxJ-MBH9SLU",

  videoTitle:
    "فيديو المحاضرة الثالثة",

  homeworkEnabled: true,

  homeworkKey:
    "thirdLecture3Homework",

  homeworkTitle:
    "واجب المحاضرة الثالثة",

  homeworkSolutionUrl:
    "https://www.youtube.com/watch?v=jC7MQZ58tjQ",

  solutionVideoUrl:
    "https://www.youtube.com/watch?v=jC7MQZ58tjQ",

  homeworkSolutionTitle:
    "حل واجب المحاضرة الثالثة",

  requiresPreviousExam: true,

  requiredExamId:
    THIRD_LECTURE_2_EXAM_ID,
};

/*
  المحاضرة الرابعة لتالتة ثانوي.

  قبل فتح الفيديو:
  يجب تسليم امتحان المحاضرة الثالثة.

  بعد مشاهدة 30%:
  يفتح واجب المحاضرة الرابعة.

  بعد تسليم الواجب:
  يفتح فيديو شرح / حل الواجب.
*/
const THIRD_FOURTH_LECTURE = {
  id: "lesson-4",

  title:
    "المحاضرة الرابعة",

  description:
    "سلّم امتحان المحاضرة الثالثة أولًا لفتح فيديو المحاضرة، وشاهد 30% من المحاضرة لفتح الواجب، وبعد تسليم الواجب يفتح فيديو شرح الواجب.",

  youtubeUrl:
    "https://www.youtube.com/watch?v=2nBNLEFcyLI",

  videoUrl:
    "https://www.youtube.com/watch?v=2nBNLEFcyLI",

  videoTitle:
    "فيديو المحاضرة الرابعة",

  homeworkEnabled: true,

  homeworkKey:
    "thirdLecture4Homework",

  homeworkTitle:
    "واجب المحاضرة الرابعة",

  homeworkSolutionUrl:
    "https://www.youtube.com/watch?v=yaoRGDPmF50",

  solutionVideoUrl:
    "https://www.youtube.com/watch?v=yaoRGDPmF50",

  homeworkSolutionTitle:
    "فيديو شرح واجب المحاضرة الرابعة",

  requiresPreviousExam: true,

  requiredExamId:
    THIRD_LECTURE_3_EXAM_ID,

  exam1: true,
  exam1Key:
    THIRD_LECTURE_4_EXAM_KEY,
  exam1Title:
    "امتحان المحاضرة الرابعة",
};

const THIRD_FIFTH_LECTURE = {
  id: "lesson-5",
  title: "المحاضرة الخامسة",
  description:
    "سلّم امتحان المحاضرة الرابعة أولًا لفتح فيديو المحاضرة الخامسة، وشاهد 30% من المحاضرة لفتح الواجب، وبعد تسليم الواجب يفتح فيديو شرح الواجب.",
  youtubeUrl:
    "https://www.youtube.com/watch?v=UtUl0vfsLVA",
  videoUrl:
    "https://www.youtube.com/watch?v=UtUl0vfsLVA",
  videoTitle:
    "فيديو المحاضرة الخامسة",
  homeworkEnabled: true,
  homeworkKey:
    "thirdLecture5Homework",
  homeworkTitle:
    "واجب المحاضرة الخامسة",
  homeworkSolutionUrl:
    "https://www.youtube.com/watch?v=2yjNltfldpc",
  solutionVideoUrl:
    "https://www.youtube.com/watch?v=2yjNltfldpc",
  homeworkSolutionTitle:
    "فيديو شرح واجب المحاضرة الخامسة",
  requiresPreviousExam: true,
  requiredExamId:
    THIRD_LECTURE_4_EXAM_ID,
  entryExamKey:
    THIRD_LECTURE_4_EXAM_KEY,
  entryExamTitle:
    "امتحان المحاضرة الرابعة",
  exam1: true,
  exam1Key: THIRD_LECTURE_5_EXAM_KEY,
  exam1Title: "امتحان المحاضرة الخامسة",
};

const THIRD_SIXTH_LECTURE = {
  id: "lesson-6",
  title: "المحاضرة السادسة - أدب الاتجاه الوجداني",
  description: "سلّم امتحان المحاضرة الخامسة أولًا لفتح فيديو المحاضرة السادسة، وشاهد 30% من المحاضرة لفتح الواجب، وبعد تسليم الواجب يفتح فيديو الواجب.",
  youtubeUrl: "https://youtu.be/qzReYngag9U?si=_RvYRlp5MBGctgJY",
  videoUrl: "https://youtu.be/qzReYngag9U?si=_RvYRlp5MBGctgJY",
  videoTitle: "المحاضرة السادسة - أدب الاتجاه الوجداني",
  homeworkEnabled: true,
  homeworkKey: "thirdLecture6Homework",
  homeworkTitle: "واجب المحاضرة السادسة",
  homeworkSolutionUrl: "https://youtu.be/g4oIr06pQjI?si=wOC56EmNAgIDJgfX",
  solutionVideoUrl: "https://youtu.be/g4oIr06pQjI?si=wOC56EmNAgIDJgfX",
  homeworkSolutionTitle: "فيديو الواجب",
  requiresPreviousExam: true,
  requiredExamId: THIRD_LECTURE_5_EXAM_ID,
};

const THIRD_SEVENTH_LECTURE = {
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

const THIRD_EIGHTH_LECTURE = {
  id: "lesson-8",
  title: "المحاضرة الثامنة شرح أدب الديوان",
  description: "سلّم امتحان المحاضرة الثامنة أولًا لفتح فيديو المحاضرة، وشاهد 30% من المحاضرة لفتح الواجب، وبعد تسليم الواجب يفتح فيديو الواجب.",
  youtubeUrl: "https://youtu.be/9SIIiWvtOxw?si=SZm8Y-ECbwtxatRr",
  videoUrl: "https://youtu.be/9SIIiWvtOxw?si=SZm8Y-ECbwtxatRr",
  videoTitle: "المحاضرة الثامنة شرح أدب الديوان",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: true,
  homeworkKey: "thirdLecture8Homework",
  homeworkTitle: "تسليم واجب المحاضرة الثامنة (أدب مدرسة الديوان)",
  homeworkSolutionUrl: "https://youtu.be/54lUQe-nk3E?si=YSYYskBhkdvnfkrC",
  solutionVideoUrl: "https://youtu.be/54lUQe-nk3E?si=YSYYskBhkdvnfkrC",
  homeworkSolutionTitle: "فيديو الواجب",
  requiresPreviousExam: true,
  requiredExamId: THIRD_LECTURE_8_EXAM_ID,
  entryExamKey: THIRD_LECTURE_8_EXAM_KEY,
  entryExamTitle: "امتحان المحاضرة الثامنة",
  courseLectureKey: "third-lecture-8",
};

const THIRD_NINTH_LECTURE = {
  id: "lesson-9",
  title: "المحاضرة التاسعة",
  description: "محتوى المحاضرة: التدريب على القراءة والنصوص، شرح نص غربة وحنين، وشرح ثلاث فصول قصة والتعبير.",
  youtubeUrl: "https://youtu.be/XF3RF3jyhVk?si=NlPxp6jjH_cK2dSV",
  videoUrl: "https://youtu.be/XF3RF3jyhVk?si=NlPxp6jjH_cK2dSV",
  videoTitle: "المحاضرة التاسعة",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: true,
  homeworkVideoOnly: true,
  homeworkTitle: "فيديو واجب المحاضرة التاسعة",
  homeworkVideoUrl: "https://youtu.be/eg4xMgPwzUw",
  requiresPreviousExam: true,
  requiredExamId: THIRD_LECTURE_9_EXAM_ID,
  entryExamKey: THIRD_LECTURE_9_EXAM_KEY,
  entryExamTitle: "امتحان المحاضرة التاسعة",
  courseLectureKey: "third-lecture-9",
};

const THIRD_TENTH_LECTURE = {
  id: "lesson-10",
  title: "المحاضرة العاشرة اسم الفاعل وصيغة المبالغة",
  description: "شاهد 30% من المحاضرة لفتح الواجب، وبعد تسليم الواجب يفتح فيديو الواجب.",
  youtubeUrl: "https://youtu.be/_KKFBmZFtdI",
  videoUrl: "https://youtu.be/_KKFBmZFtdI",
  videoTitle: "المحاضرة العاشرة اسم الفاعل وصيغة المبالغة",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: true,
  homeworkKey: "thirdLecture10Homework",
  homeworkTitle: "تسليم واجب المحاضرة العاشرة (اسم الفاعل وصيغة المبالغة)",
  homeworkSolutionUrl: "https://youtu.be/0kjcfazlf_8?si=02wC1iI8v9mx-Olg",
  solutionVideoUrl: "https://youtu.be/0kjcfazlf_8?si=02wC1iI8v9mx-Olg",
  homeworkSolutionTitle: "ڤيديو واجب المحاضرة العاشرة اسم الفاعل وصيغة المبالغة",
  courseLectureKey: "third-lecture-10",
};

const THIRD_ELEVENTH_LECTURE = {
  id: "lesson-11",
  title: "المحاضرة الحادية عشر شرح اسم المفعول",
  description: "سلّم امتحان المحاضرة الحادية عشر أولًا لفتح فيديو المحاضرة، وشاهد 30% من المحاضرة لفتح الواجب، وبعد تسليم الواجب يفتح فيديو الواجب.",
  youtubeUrl: "https://youtu.be/hGQPu-0_7HU?si=3AJJkmBZO_ooC822",
  videoUrl: "https://youtu.be/hGQPu-0_7HU?si=3AJJkmBZO_ooC822",
  videoTitle: "المحاضرة الحادية عشر شرح اسم المفعول",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: true,
  homeworkKey: "thirdLecture11Homework",
  homeworkTitle: "تسليم واجب المحاضرة الحادية عشر (اسم المفعول)",
  homeworkSolutionUrl: "https://youtu.be/yN4HIAmyAP0?si=V39J-nS-Gu2wfaR1",
  solutionVideoUrl: "https://youtu.be/yN4HIAmyAP0?si=V39J-nS-Gu2wfaR1",
  homeworkSolutionTitle: "ڤيديو واجب المحاضرة الحادية عشر اسم المفعول",
  requiresPreviousExam: true,
  requiredExamId: THIRD_LECTURE_11_EXAM_ID,
  entryExamKey: THIRD_LECTURE_11_EXAM_KEY,
  entryExamTitle: "امتحان المحاضرة الحادية عشر",
  courseLectureKey: "third-lecture-11",
};

const THIRD_TWELFTH_LECTURE = {
  id: "lesson-12",
  title: "المحاضرة الثانية عشرة المصادر واسم المرة واسم الهيئة",
  description: "سلّم امتحان المحاضرة الثانية عشرة أولًا لفتح فيديو المحاضرة، وشاهد 30% من المحاضرة لفتح الواجب، وبعد تسليم الواجب يفتح فيديو حل الواجب.",
  youtubeUrl: "https://youtu.be/DdqNgrl3s8M?si=k6n2D1qz27q-MwQf",
  videoUrl: "https://youtu.be/DdqNgrl3s8M?si=k6n2D1qz27q-MwQf",
  videoTitle: "المحاضرة الثانية عشرة المصادر واسم المرة واسم الهيئة",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: true,
  homeworkKey: "thirdLecture12Homework",
  homeworkTitle: "تسليم واجب المحاضرة الثانية عشر (المصادر + اسم المرة + اسم الهيئة)",
  homeworkSolutionUrl: "https://youtu.be/z5YBVZiHEPM",
  solutionVideoUrl: "https://youtu.be/z5YBVZiHEPM",
  homeworkSolutionTitle: "واجب المصادر واسم المرة واسم الهيئة",
  requiresPreviousExam: true,
  requiredExamId: THIRD_LECTURE_12_EXAM_ID,
  entryExamKey: THIRD_LECTURE_12_EXAM_KEY,
  entryExamTitle: "امتحان المحاضرة الثانية عشر",
  courseLectureKey: "third-lecture-12",
};

const THIRD_THIRTEENTH_LECTURE = {
  id: "lesson-13",
  title: "المحاضرة الثالثة عشرة شرح الاسم الممدود وبناء الأفعال للمجهول واسم الزمان والمكان واسم الآلة والفصل السابع والثامن والتاسع قصة",
  description: "سلّم امتحان المحاضرة الثالثة عشرة أولًا لفتح فيديو المحاضرة، وشاهد 30% من المحاضرة لفتح الواجب، وبعد تسليم الواجب يفتح فيديو حل الواجب.",
  youtubeUrl: "https://youtu.be/xCiPBxUix2Y?si=NjDUg7R95T-ZwG1c",
  videoUrl: "https://youtu.be/xCiPBxUix2Y?si=NjDUg7R95T-ZwG1c",
  videoTitle: "المحاضرة الثالثة عشرة شرح الاسم الممدود وبناء الأفعال للمجهول واسم الزمان والمكان واسم الآلة والفصل السابع والثامن والتاسع قصة",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: true,
  homeworkKey: "thirdLecture13Homework",
  homeworkTitle: "تسليم واجب المحاضرة الثالثة عشر (اسم الزمان والمكان واسم الآلة + الفصل السابع والفصل الثامن قصة + بناء الأفعال للمجهول + الاسم الممدود)",
  homeworkSolutionUrl: "https://youtu.be/Kp_5yGSGSnk?si=KOFVZnfpVSOFhKZr",
  solutionVideoUrl: "https://youtu.be/Kp_5yGSGSnk?si=KOFVZnfpVSOFhKZr",
  homeworkSolutionTitle: "ڤيديو تسليم واجب المحاضرة الثالثة عشر (اسم الزمان والمكان واسم الآلة + الفصل السابع والفصل الثامن قصة + بناء الأفعال للمجهول + الاسم الممدود)",
  requiresPreviousExam: true,
  requiredExamId: THIRD_LECTURE_13_EXAM_ID,
  entryExamKey: THIRD_LECTURE_13_EXAM_KEY,
  entryExamTitle: "امتحان المحاضرة الثالثة عشرة",
  courseLectureKey: "third-lecture-13",
};

const THIRD_FOURTEENTH_LECTURE = {
  id: "lesson-14",
  title: "المحاضرة الرابعة عشرة شرح اسم التفضيل والاسم المنقوص والمقصور",
  description: "سلّم امتحان المحاضرة الرابعة عشرة أولًا لفتح فيديو المحاضرة، وشاهد 30% من المحاضرة لفتح الواجب، وبعد تسليم الواجب يفتح فيديو حل الواجب.",
  youtubeUrl: "https://youtu.be/tpT-nojrJBw?si=jsStMZQmJdKDkvoa",
  videoUrl: "https://youtu.be/tpT-nojrJBw?si=jsStMZQmJdKDkvoa",
  videoTitle: "المحاضرة الرابعة عشرة شرح اسم التفضيل والاسم المنقوص والمقصور",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: true,
  homeworkKey: "thirdLecture14Homework",
  homeworkTitle: "تسليم واجب المحاضرة الرابعة عشرة (نهاية الوحدة الثانية أسلوب التفضيل + الاسم المقصور والمنقوص)",
  homeworkSolutionUrl: "https://youtu.be/McYKYui-WE0?si=w92tdV825yAKwhNe",
  solutionVideoUrl: "https://youtu.be/McYKYui-WE0?si=w92tdV825yAKwhNe",
  homeworkSolutionTitle: "ڤيديو واجب المحاضرة الرابعة عشرة (نهاية الوحدة الثانية أسلوب التفضيل + الاسم المقصور والمنقوص)",
  requiresPreviousExam: true,
  requiredExamId: THIRD_LECTURE_14_EXAM_ID,
  entryExamKey: THIRD_LECTURE_14_EXAM_KEY,
  entryExamTitle: "امتحان المحاضرة الرابعة عشر",
  courseLectureKey: "third-lecture-14",
};

const THIRD_FIFTEENTH_LECTURE = {
  id: "lesson-15",
  title: "المحاضرة الخامسة عشرة شرح البلاغة كاملة الجزء الاول",
  description: "",
  youtubeUrl: "https://youtu.be/f2K428FsvBg",
  videoUrl: "https://youtu.be/f2K428FsvBg",
  videoTitle: "المحاضرة الخامسة عشرة شرح البلاغة كاملة الجزء الاول",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: false,
  courseLectureKey: "third-lecture-15",
};

const THIRD_FIFTEENTH_PART_2_LECTURE = {
  id: "lesson-15-part-2",
  title: "المحاضرة الخامسة عشرة شرح البلاغة كاملة الجزء الثاني",
  description: "",
  youtubeUrl: "https://youtu.be/YNe954UuuK0",
  videoUrl: "https://youtu.be/YNe954UuuK0",
  videoTitle: "المحاضرة الخامسة عشرة شرح البلاغة كاملة الجزء الثاني",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: false,
  courseLectureKey: "third-lecture-15-part-2",
};

const THIRD_FIFTEENTH_PROSE_LECTURE = {
  id: "lesson-15-prose",
  title: "المحاضرة الخامسة عشرة تالتة ثانوي شرح أدب النثر",
  description: "",
  youtubeUrl: "https://youtu.be/l9l5vZR6zAM",
  videoUrl: "https://youtu.be/l9l5vZR6zAM",
  videoTitle: "المحاضرة الخامسة عشرة تالتة ثانوي شرح أدب النثر",
  exam1: false,
  exam1Key: "",
  exam1Title: "",
  homeworkEnabled: false,
  protectedVideo: true,
  courseLectureKey: "third-lecture-15-prose",
};

function ProtectedPlayerControls({ player }) {
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!player) return undefined;
    const tick = async () => {
      try {
        const state = await player.getPlayerState();
        setPlaying(state === 1);
        setCurrent(Number(await player.getCurrentTime()) || 0);
        setDuration(Number(await player.getDuration()) || 0);
      } catch (error) {
        // تجاهل أخطاء المشغل أثناء التحميل
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [player]);

  const toggle = async () => {
    if (!player) return;
    try {
      const state = await player.getPlayerState();
      if (state === 1) player.pauseVideo();
      else player.playVideo();
    } catch (error) {
      // تجاهل
    }
  };

  const format = (value) => {
    const total = Math.max(0, Math.floor(value || 0));
    const m = Math.floor(total / 60);
    const sec = String(total % 60).padStart(2, "0");
    return `${m}:${sec}`;
  };

  return (
    <>
      {/* طبقة تغطي المشغل بالكامل: تمنع أي ضغطة من الوصول لليوتيوب */}
      <div
        aria-hidden="true"
        onClick={toggle}
        onContextMenu={(event) => event.preventDefault()}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 5,
          background: "transparent",
          cursor: "pointer",
        }}
      />
      <div
        dir="ltr"
        onClick={(event) => event.stopPropagation()}
        onContextMenu={(event) => event.preventDefault()}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "46px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          padding: "0 12px",
          background: "#000",
          zIndex: 6,
          color: "#fff",
          fontSize: "13px",
        }}
      >
        <button
          type="button"
          onClick={toggle}
          style={{
            background: "transparent",
            border: "none",
            color: "#fff",
            fontSize: "18px",
            cursor: "pointer",
            width: "28px",
          }}
        >
          {playing ? "❚❚" : "▶"}
        </button>
        <span>{format(current)}</span>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={1}
          value={Math.min(current, duration || 1)}
          onChange={(event) => {
            const next = Number(event.target.value);
            setCurrent(next);
            try {
              player?.seekTo(next, true);
            } catch (error) {
              // تجاهل
            }
          }}
          style={{ flex: 1 }}
        />
        <span>{format(duration)}</span>
      </div>
    </>
  );
}

function renderUnderlinedQuestionText(text) {
  if (
    typeof text !== "string" ||
    !text.includes("~")
  ) {
    return text;
  }

  return text
    .split("~")
    .map((part, index) =>
      index % 2 === 1 ? (
        <u key={index}>
          {part}
        </u>
      ) : (
        <span key={index}>
          {part}
        </span>
      )
    );
}

function AllCourses({
  currentStudent,
}) {
  const platformWhatsAppNumber =
    "201114497910";

  const [courses, setCourses] =
    useState([]);

  const [
    studentData,
    setStudentData,
  ] = useState(
    currentStudent || null
  );

  const [
    selectedCourse,
    setSelectedCourse,
  ] = useState(null);

  const [
    selectedExam,
    setSelectedExam,
  ] = useState(null);

  /*
    ============================
    الواجب داخل الكورس
    ============================
  */

  const [
    selectedHomework,
    setSelectedHomework,
  ] = useState(null);

  const [
    selectedHomeworkLesson,
    setSelectedHomeworkLesson,
  ] = useState(null);

  const [
    homeworkAnswers,
    setHomeworkAnswers,
  ] = useState({});

  const [
    homeworkResult,
    setHomeworkResult,
  ] = useState(null);

  const [
    currentHomeworkQuestionIndex,
    setCurrentHomeworkQuestionIndex,
  ] = useState(0);

  const [
    isSubmittingHomework,
    setIsSubmittingHomework,
  ] = useState(false);

  const [
    activeLesson,
    setActiveLesson,
  ] = useState(null);

  const [
    youtubePlayer,
    setYoutubePlayer,
  ] = useState(null);

  const [
    videoIsPlaying,
    setVideoIsPlaying,
  ] = useState(false);

  const [
    watchPercent,
    setWatchPercent,
  ] = useState(0);

  const [
    isSavingWatch,
    setIsSavingWatch,
  ] = useState(false);

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [
    coursesError,
    setCoursesError,
  ] = useState("");

  /*
    كود الشهر / الترم
  */

  const [
    activationCodes,
    setActivationCodes,
  ] = useState({});

  const [
    activatingCourseId,
    setActivatingCourseId,
  ] = useState("");

  /*
    أكواد المحاضرات
  */

  const [
    lessonActivationCodes,
    setLessonActivationCodes,
  ] = useState({});

  const [
    activatingLessonId,
    setActivatingLessonId,
  ] = useState("");

  const [comprehensiveExamCode, setComprehensiveExamCode] = useState("");
  const [activatingComprehensiveExam, setActivatingComprehensiveExam] = useState(false);
  const [comprehensiveExamCodeAccess, setComprehensiveExamCodeAccess] = useState({});

  const savingWatchRef =
    useRef(new Set());

  const studentUid =
    currentStudent?.uid ||
    auth.currentUser?.uid ||
    "";

  const studentGrade =
    studentData?.grade ||
    currentStudent?.grade ||
    "";

  /*
    ============================
    Helpers
    ============================
  */

  function normalizeGrade(
    grade
  ) {
    if (!grade) {
      return "";
    }

    return String(grade)
      .trim()
      .replace(
        /^الصف\s+/,
        ""
      );
  }

  function normalizeText(
    value
  ) {
    if (!value) {
      return "";
    }

    return String(value)
      .trim()
      .replace(
        /\s+/g,
        " "
      );
  }

  function hasValue(
    value
  ) {
    return (
      typeof value ===
        "string" &&
      value.trim() !== ""
    );
  }

  /*
    ============================
    هل السؤال مقالي؟
    ============================

    يدعم:
    type: "essay"

    ويدعم كذلك السؤال الذي يحتوي
    acceptedAnswers ولا يحتوي options
  */

  function isEssayQuestion(
    question
  ) {
    if (!question) {
      return false;
    }

    if (
      question.type ===
      "essay"
    ) {
      return true;
    }

    if (
      Array.isArray(
        question.acceptedAnswers
      ) &&
      question.acceptedAnswers.length >
        0 &&
      !Array.isArray(
        question.options
      )
    ) {
      return true;
    }

    return false;
  }

  /*
    ============================
    تجهيز الإجابات النموذجية للمقالي
    ============================
  */

  function getEssayAcceptedAnswers(
    question
  ) {
    if (!question) {
      return [];
    }

    if (
      Array.isArray(
        question.acceptedAnswers
      )
    ) {
      return question.acceptedAnswers
        .map((answer) =>
          String(
            answer || ""
          ).trim()
        )
        .filter(Boolean);
    }

    if (
      Array.isArray(
        question.correctAnswers
      )
    ) {
      return question.correctAnswers
        .map((answer) =>
          String(
            answer || ""
          ).trim()
        )
        .filter(Boolean);
    }

    if (
      typeof question.correctAnswer ===
      "string"
    ) {
      const value =
        question.correctAnswer.trim();

      return value
        ? [value]
        : [];
    }

    if (
      typeof question.modelAnswer ===
      "string"
    ) {
      const value =
        question.modelAnswer.trim();

      return value
        ? [value]
        : [];
    }

    if (
      typeof question.answer ===
      "string"
    ) {
      const value =
        question.answer.trim();

      return value
        ? [value]
        : [];
    }

    return [];
  }

  /*
    ============================
    هل السؤال تمت إجابته؟
    ============================
  */

  function isHomeworkQuestionAnswered(
    question,
    answer
  ) {
    if (
      isEssayQuestion(
        question
      )
    ) {
      return (
        typeof answer ===
          "string" &&
        answer.trim().length >
          0
      );
    }

    return (
      answer !== undefined &&
      answer !== null
    );
  }

  /*
    ============================
    تصحيح السؤال المقالي بالـ AI
    ============================
  */

  async function gradeEssayWithAI(
    studentAnswer,
    question
  ) {
    const cleanStudentAnswer =
      String(
        studentAnswer || ""
      ).trim();

    const acceptedAnswers =
      getEssayAcceptedAnswers(
        question
      );

    if (
      !cleanStudentAnswer
    ) {
      return false;
    }

    if (
      acceptedAnswers.length ===
      0
    ) {
      console.error(
        "Essay question has no accepted answers:",
        question
      );

      throw new Error(
        "ESSAY_REFERENCE_MISSING"
      );
    }

    const response =
      await fetch(
        AI_GRADER_URL,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            question:
              String(
                question?.question ||
                  ""
              ).trim(),

            acceptedAnswers,

            studentAnswer:
              cleanStudentAnswer,
          }),
        }
      );

    if (!response.ok) {
      throw new Error(
        "AI_GRADING_FAILED"
      );
    }

    const data =
      await response.json();

    if (
      data?.success !==
        true ||
      typeof data?.isCorrect !==
        "boolean"
    ) {
      throw new Error(
        "AI_GRADING_FAILED"
      );
    }

    return (
      data.isCorrect ===
      true
    );
  }

  /*
    ============================
    تجهيز محتوى أولى وتانية ثانوي
    ============================
  */

  function prepareFirstAndSecondSecondaryCourse(
    course
  ) {
    if (!course) {
      return course;
    }

    /*
      ============================
      أولى ثانوي
      ============================
    */

    if (course.id === "first-final-revision-course") {
      return {
        ...course,
        lessons: [
          {
            ...FIRST_FINAL_REVISION_LECTURE_1,
          },
          {
            ...FIRST_FINAL_REVISION_LECTURE_2,
          },
        ],
      };
    }

    if (course.id === "first-month-3-course") {
      return {
        ...course,
        lessons: [
          {
            ...FIRST_SECONDARY_NINTH_LECTURE,
            courseLectureKey: "first-secondary-lecture-9",
          },
          {
            ...FIRST_SECONDARY_TENTH_LECTURE,
            courseLectureKey: "first-secondary-lecture-10",
          },
          {
            ...FIRST_NOVEMBER_REVIEW_VIDEO,
          },
          {
            ...FIRST_NOVEMBER_REVIEW_BOOKLET,
          },
        ],
      };
    }

    if (course.id === "first-month-2-course") {
      return {
        ...course,
        lessons: [
          {
            ...FIRST_SECONDARY_FIFTH_LECTURE,
            courseLectureKey: "first-secondary-lecture-5",
          },
          {
            ...FIRST_SECONDARY_SIXTH_LECTURE,
            courseLectureKey: "first-secondary-lecture-6",
          },
          {
            ...FIRST_SECONDARY_SEVENTH_LECTURE,
            courseLectureKey: "first-secondary-lecture-7",
          },
          {
            ...FIRST_SECONDARY_EIGHTH_LECTURE,
            courseLectureKey: "first-secondary-lecture-8",
          },
        ],
      };
    }

    if (
      FIRST_SECONDARY_COURSE_IDS.has(
        course.id
      )
    ) {
      let lessons =
        Array.isArray(
          course.lessons
        )
          ? [...course.lessons]
          : [];

      /*
        المحاضرة الأولى
      */

      const firstLessonIndex =
        lessons.findIndex(
          (lesson) =>
            lesson?.id ===
              "lesson-1" ||
            lesson?.courseLectureKey ===
              "first-secondary-lecture-1"
        );

      if (
        firstLessonIndex >= 0
      ) {
        lessons[
          firstLessonIndex
        ] = {
          ...lessons[
            firstLessonIndex
          ],

          ...FIRST_SECONDARY_FIRST_LECTURE,

          courseLectureKey:
            "first-secondary-lecture-1",
        };
      } else {
        lessons.unshift({
          ...FIRST_SECONDARY_FIRST_LECTURE,

          courseLectureKey:
            "first-secondary-lecture-1",
        });
      }

      /*
        المحاضرة الثانية
      */

      const secondLessonIndex =
        lessons.findIndex(
          (lesson) =>
            lesson?.id ===
              "lesson-2" ||
            lesson?.courseLectureKey ===
              "first-secondary-lecture-2"
        );

      if (
        secondLessonIndex >= 0
      ) {
        lessons[
          secondLessonIndex
        ] = {
          ...lessons[
            secondLessonIndex
          ],

          ...FIRST_SECONDARY_SECOND_LECTURE,

          courseLectureKey:
            "first-secondary-lecture-2",
        };
      } else {
        lessons.push({
          ...FIRST_SECONDARY_SECOND_LECTURE,

          courseLectureKey:
            "first-secondary-lecture-2",
        });
      }

      const thirdLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-3" || lesson?.courseLectureKey === "first-secondary-lecture-3");
      if (thirdLessonIndex >= 0) lessons[thirdLessonIndex] = { ...lessons[thirdLessonIndex], ...FIRST_SECONDARY_THIRD_LECTURE, courseLectureKey: "first-secondary-lecture-3" };
      else lessons.push({ ...FIRST_SECONDARY_THIRD_LECTURE, courseLectureKey: "first-secondary-lecture-3" });

      const fourthLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-4" || lesson?.courseLectureKey === "first-secondary-lecture-4");
      if (fourthLessonIndex >= 0) lessons[fourthLessonIndex] = { ...lessons[fourthLessonIndex], ...FIRST_SECONDARY_FOURTH_LECTURE, courseLectureKey: "first-secondary-lecture-4" };
      else lessons.push({ ...FIRST_SECONDARY_FOURTH_LECTURE, courseLectureKey: "first-secondary-lecture-4" });

      if (course.id === "first-term-course") {
        const fifthLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-5" || lesson?.courseLectureKey === "first-secondary-lecture-5");
        if (fifthLessonIndex >= 0) lessons[fifthLessonIndex] = { ...lessons[fifthLessonIndex], ...FIRST_SECONDARY_FIFTH_LECTURE, courseLectureKey: "first-secondary-lecture-5" };
        else lessons.push({ ...FIRST_SECONDARY_FIFTH_LECTURE, courseLectureKey: "first-secondary-lecture-5" });

        // المحاضرة السادسة تظهر أيضًا داخل كورس الترم الأول لأولى ثانوي.
        const sixthLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-6" || lesson?.courseLectureKey === "first-secondary-lecture-6");
        if (sixthLessonIndex >= 0) lessons[sixthLessonIndex] = { ...lessons[sixthLessonIndex], ...FIRST_SECONDARY_SIXTH_LECTURE, courseLectureKey: "first-secondary-lecture-6" };
        else lessons.push({ ...FIRST_SECONDARY_SIXTH_LECTURE, courseLectureKey: "first-secondary-lecture-6" });

        // المحاضرة السابعة تظهر أيضًا داخل كورس الترم الأول لأولى ثانوي.
        const seventhFirstLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-7" || lesson?.courseLectureKey === "first-secondary-lecture-7");
        if (seventhFirstLessonIndex >= 0) lessons[seventhFirstLessonIndex] = { ...lessons[seventhFirstLessonIndex], ...FIRST_SECONDARY_SEVENTH_LECTURE, courseLectureKey: "first-secondary-lecture-7" };
        else lessons.push({ ...FIRST_SECONDARY_SEVENTH_LECTURE, courseLectureKey: "first-secondary-lecture-7" });

        // المحاضرة الثامنة تظهر أيضًا داخل كورس الترم الأول لأولى ثانوي.
        const eighthFirstLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-8" || lesson?.courseLectureKey === "first-secondary-lecture-8");
        if (eighthFirstLessonIndex >= 0) lessons[eighthFirstLessonIndex] = { ...lessons[eighthFirstLessonIndex], ...FIRST_SECONDARY_EIGHTH_LECTURE, courseLectureKey: "first-secondary-lecture-8" };
        else lessons.push({ ...FIRST_SECONDARY_EIGHTH_LECTURE, courseLectureKey: "first-secondary-lecture-8" });

        // المحاضرة التاسعة تظهر أيضًا داخل كورس الترم الأول لأولى ثانوي.
        const ninthFirstLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-9" || lesson?.courseLectureKey === "first-secondary-lecture-9");
        if (ninthFirstLessonIndex >= 0) lessons[ninthFirstLessonIndex] = { ...lessons[ninthFirstLessonIndex], ...FIRST_SECONDARY_NINTH_LECTURE, courseLectureKey: "first-secondary-lecture-9" };
        else lessons.push({ ...FIRST_SECONDARY_NINTH_LECTURE, courseLectureKey: "first-secondary-lecture-9" });

        // المحاضرة العاشرة تظهر أيضًا داخل كورس الترم الأول لأولى ثانوي.
        const tenthFirstLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-10" || lesson?.courseLectureKey === "first-secondary-lecture-10");
        if (tenthFirstLessonIndex >= 0) lessons[tenthFirstLessonIndex] = { ...lessons[tenthFirstLessonIndex], ...FIRST_SECONDARY_TENTH_LECTURE, courseLectureKey: "first-secondary-lecture-10" };
        else lessons.push({ ...FIRST_SECONDARY_TENTH_LECTURE, courseLectureKey: "first-secondary-lecture-10" });

        // المحاضرة الثانية - المراجعة النهائية تظهر أيضًا داخل كورس الترم الأول لأولى ثانوي.
        const finalRevisionTwoIndex = lessons.findIndex((lesson) => lesson?.id === "final-revision-lecture-2" || lesson?.courseLectureKey === "first-final-revision-lecture-2");
        if (finalRevisionTwoIndex >= 0) lessons[finalRevisionTwoIndex] = { ...lessons[finalRevisionTwoIndex], ...FIRST_FINAL_REVISION_LECTURE_2 };
        else lessons.push({ ...FIRST_FINAL_REVISION_LECTURE_2 });
      }

      // مراجعة شهر أكتوبر - فيديو فقط بدون امتحان أو واجب
      const octoberReview = {
        id: "first-october-review",
        title: "مراجعة شهر أكتوبر أقوى مراجعة لأمتحان الشهر الأول",
        description: "",
        youtubeUrl: "https://youtu.be/SHzayit3pag",
        videoUrl: "https://youtu.be/SHzayit3pag",
        exam1: false,
        exam1Key: "",
        exam1Title: "",
        homeworkEnabled: false,
        homeworkKey: "",
        courseLectureKey: "first-october-review",
      };

      const octoberReviewIndex = lessons.findIndex(
        (lesson) =>
          lesson?.id === "first-october-review" ||
          lesson?.courseLectureKey === "first-october-review"
      );

      if (octoberReviewIndex >= 0) {
        lessons[octoberReviewIndex] = {
          ...lessons[octoberReviewIndex],
          ...octoberReview,
        };
      } else {
        lessons.push(octoberReview);
      }

      // فيديو مراجعة شهر نوفمبر والملزمة: داخل كورس الترم فقط، في آخر الكورس.
      if (course.id === "first-term-course") {
        const novemberReviewVideoIndex = lessons.findIndex((lesson) => lesson?.id === "first-november-review-video" || lesson?.courseLectureKey === "first-november-review-video");
        if (novemberReviewVideoIndex >= 0) lessons[novemberReviewVideoIndex] = { ...lessons[novemberReviewVideoIndex], ...FIRST_NOVEMBER_REVIEW_VIDEO };
        else lessons.push({ ...FIRST_NOVEMBER_REVIEW_VIDEO });

        const novemberReviewBookletIndex = lessons.findIndex((lesson) => lesson?.id === "first-november-review-booklet" || lesson?.courseLectureKey === "first-november-review-booklet");
        if (novemberReviewBookletIndex >= 0) lessons[novemberReviewBookletIndex] = { ...lessons[novemberReviewBookletIndex], ...FIRST_NOVEMBER_REVIEW_BOOKLET };
        else lessons.push({ ...FIRST_NOVEMBER_REVIEW_BOOKLET });

        // الفيديو ثم الملزمة تحته مباشرة.
        const videoPosition = lessons.findIndex((lesson) => lesson?.id === "first-november-review-video");
        const bookletPosition = lessons.findIndex((lesson) => lesson?.id === "first-november-review-booklet");
        if (videoPosition >= 0 && bookletPosition >= 0 && bookletPosition !== videoPosition + 1) {
          const [bookletLesson] = lessons.splice(bookletPosition, 1);
          const newVideoPosition = lessons.findIndex((lesson) => lesson?.id === "first-november-review-video");
          lessons.splice(newVideoPosition + 1, 0, bookletLesson);
        }
      }

      return {
        ...course,
        lessons,
      };
    }

    /*
      تانية ثانوي - كورس الشهر الثالث: المحاضرتان التاسعة والعاشرة فقط
    */

    if (course.id === "second-month-4-course") {
      return {
        ...course,
        lessons: [
          {
            ...SECOND_SECONDARY_THIRTEENTH_LECTURE,
            courseLectureKey: "second-secondary-lecture-13",
          },
          {
            ...SECOND_SECONDARY_FOURTEENTH_LECTURE,
          },
        ],
      };
    }

    if (course.id === "second-month-3-course") {
      return {
        ...course,
        lessons: [
          {
            ...SECOND_SECONDARY_NINTH_LECTURE,
            courseLectureKey: "second-secondary-lecture-9",
          },
          {
            ...SECOND_SECONDARY_TENTH_LECTURE,
            courseLectureKey: "second-secondary-lecture-10",
          },
          {
            ...SECOND_SECONDARY_ELEVENTH_LECTURE,
            courseLectureKey: "second-secondary-lecture-11",
          },
          {
            ...SECOND_SECONDARY_TWELFTH_LECTURE,
            courseLectureKey: "second-secondary-lecture-12",
          },
        ],
      };
    }

    /*
      ============================
      تانية ثانوي
      ============================
    */

    if (
      SECOND_SECONDARY_COURSE_IDS.has(
        course.id
      )
    ) {
      let lessons =
        Array.isArray(
          course.lessons
        )
          ? [...course.lessons]
          : [];

      const firstLessonIndex =
        lessons.findIndex(
          (lesson) =>
            lesson?.id ===
              "lesson-1" ||
            lesson?.courseLectureKey ===
              "second-secondary-lecture-1"
        );

      if (
        firstLessonIndex >= 0
      ) {
        lessons[
          firstLessonIndex
        ] = {
          ...lessons[
            firstLessonIndex
          ],

          ...SECOND_SECONDARY_FIRST_LECTURE,

          courseLectureKey:
            "second-secondary-lecture-1",
        };
      } else {
        lessons.unshift({
          ...SECOND_SECONDARY_FIRST_LECTURE,

          courseLectureKey:
            "second-secondary-lecture-1",
        });
      }

      const secondLessonIndex =
        lessons.findIndex(
          (lesson) =>
            lesson?.id ===
              "lesson-2" ||
            lesson?.courseLectureKey ===
              "second-secondary-lecture-2"
        );

      if (
        secondLessonIndex >= 0
      ) {
        lessons[
          secondLessonIndex
        ] = {
          ...lessons[
            secondLessonIndex
          ],

          ...SECOND_SECONDARY_SECOND_LECTURE,

          courseLectureKey:
            "second-secondary-lecture-2",
        };
      } else {
        lessons.push({
          ...SECOND_SECONDARY_SECOND_LECTURE,

          courseLectureKey:
            "second-secondary-lecture-2",
        });
      }

      const thirdLessonIndex =
        lessons.findIndex(
          (lesson) =>
            lesson?.id ===
              "lesson-3" ||
            lesson?.courseLectureKey ===
              "second-secondary-lecture-3"
        );

      if (
        thirdLessonIndex >= 0
      ) {
        lessons[
          thirdLessonIndex
        ] = {
          ...lessons[
            thirdLessonIndex
          ],
          ...SECOND_SECONDARY_THIRD_LECTURE,
          courseLectureKey:
            "second-secondary-lecture-3",
        };
      } else {
        lessons.push({
          ...SECOND_SECONDARY_THIRD_LECTURE,
          courseLectureKey:
            "second-secondary-lecture-3",
        });
      }

      const fourthLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-4" || lesson?.courseLectureKey === "second-secondary-lecture-4");
      if (fourthLessonIndex >= 0) lessons[fourthLessonIndex] = { ...lessons[fourthLessonIndex], ...SECOND_SECONDARY_FOURTH_LECTURE, courseLectureKey: "second-secondary-lecture-4" };
      else lessons.push({ ...SECOND_SECONDARY_FOURTH_LECTURE, courseLectureKey: "second-secondary-lecture-4" });

      // المحاضرتان الخامسة والسادسة تظهران في كورس الشهر الثاني وكورس الترم فقط.
      if (["second-month-2-course", "second-term-course"].includes(course.id)) {
        const fifthLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-5" || lesson?.courseLectureKey === "second-secondary-lecture-5");
        if (fifthLessonIndex >= 0) lessons[fifthLessonIndex] = { ...lessons[fifthLessonIndex], ...SECOND_SECONDARY_FIFTH_LECTURE, courseLectureKey: "second-secondary-lecture-5" };
        else lessons.push({ ...SECOND_SECONDARY_FIFTH_LECTURE, courseLectureKey: "second-secondary-lecture-5" });

        const sixthLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-6" || lesson?.courseLectureKey === "second-secondary-lecture-6");
        if (sixthLessonIndex >= 0) lessons[sixthLessonIndex] = { ...lessons[sixthLessonIndex], ...SECOND_SECONDARY_SIXTH_LECTURE, courseLectureKey: "second-secondary-lecture-6" };
        else lessons.push({ ...SECOND_SECONDARY_SIXTH_LECTURE, courseLectureKey: "second-secondary-lecture-6" });

        const seventhLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-7" || lesson?.courseLectureKey === "second-secondary-lecture-7");
        if (seventhLessonIndex >= 0) lessons[seventhLessonIndex] = { ...lessons[seventhLessonIndex], ...SECOND_SECONDARY_SEVENTH_LECTURE, courseLectureKey: "second-secondary-lecture-7" };
        else lessons.push({ ...SECOND_SECONDARY_SEVENTH_LECTURE, courseLectureKey: "second-secondary-lecture-7" });

        const eighthLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-8" || lesson?.courseLectureKey === "second-secondary-lecture-8");
        if (eighthLessonIndex >= 0) lessons[eighthLessonIndex] = { ...lessons[eighthLessonIndex], ...SECOND_SECONDARY_EIGHTH_LECTURE, courseLectureKey: "second-secondary-lecture-8" };
        else lessons.push({ ...SECOND_SECONDARY_EIGHTH_LECTURE, courseLectureKey: "second-secondary-lecture-8" });
      }

      // المحاضرتان التاسعة والعاشرة تظهران في كورس الترم فقط (وكورس الشهر الثالث له قائمته الخاصة).
      if (course.id === "second-term-course") {
        const ninthSecondLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-9" || lesson?.courseLectureKey === "second-secondary-lecture-9");
        if (ninthSecondLessonIndex >= 0) lessons[ninthSecondLessonIndex] = { ...lessons[ninthSecondLessonIndex], ...SECOND_SECONDARY_NINTH_LECTURE, courseLectureKey: "second-secondary-lecture-9" };
        else lessons.push({ ...SECOND_SECONDARY_NINTH_LECTURE, courseLectureKey: "second-secondary-lecture-9" });

        const tenthSecondLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-10" || lesson?.courseLectureKey === "second-secondary-lecture-10");
        if (tenthSecondLessonIndex >= 0) lessons[tenthSecondLessonIndex] = { ...lessons[tenthSecondLessonIndex], ...SECOND_SECONDARY_TENTH_LECTURE, courseLectureKey: "second-secondary-lecture-10" };
        else lessons.push({ ...SECOND_SECONDARY_TENTH_LECTURE, courseLectureKey: "second-secondary-lecture-10" });

        const eleventhSecondLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-11" || lesson?.courseLectureKey === "second-secondary-lecture-11");
        if (eleventhSecondLessonIndex >= 0) lessons[eleventhSecondLessonIndex] = { ...lessons[eleventhSecondLessonIndex], ...SECOND_SECONDARY_ELEVENTH_LECTURE, courseLectureKey: "second-secondary-lecture-11" };
        else lessons.push({ ...SECOND_SECONDARY_ELEVENTH_LECTURE, courseLectureKey: "second-secondary-lecture-11" });

        const twelfthSecondLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-12" || lesson?.courseLectureKey === "second-secondary-lecture-12");
        if (twelfthSecondLessonIndex >= 0) lessons[twelfthSecondLessonIndex] = { ...lessons[twelfthSecondLessonIndex], ...SECOND_SECONDARY_TWELFTH_LECTURE, courseLectureKey: "second-secondary-lecture-12" };
        else lessons.push({ ...SECOND_SECONDARY_TWELFTH_LECTURE, courseLectureKey: "second-secondary-lecture-12" });

        const thirteenthSecondLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-13" || lesson?.courseLectureKey === "second-secondary-lecture-13");
        if (thirteenthSecondLessonIndex >= 0) lessons[thirteenthSecondLessonIndex] = { ...lessons[thirteenthSecondLessonIndex], ...SECOND_SECONDARY_THIRTEENTH_LECTURE, courseLectureKey: "second-secondary-lecture-13" };
        else lessons.push({ ...SECOND_SECONDARY_THIRTEENTH_LECTURE, courseLectureKey: "second-secondary-lecture-13" });

        const fourteenthSecondLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-14" || lesson?.courseLectureKey === "second-secondary-lecture-14");
        if (fourteenthSecondLessonIndex >= 0) lessons[fourteenthSecondLessonIndex] = { ...lessons[fourteenthSecondLessonIndex], ...SECOND_SECONDARY_FOURTEENTH_LECTURE };
        else lessons.push({ ...SECOND_SECONDARY_FOURTEENTH_LECTURE });
      }

      // مراجعة أكتوبر: فيديو فقط في كورس الشهر الثاني وكورس الترم.
      if (
        course.id === "second-month-2-course" ||
        course.id === "second-term-course"
      ) {
        const octoberReviewLesson = {
          id: "second-october-review",
          title: "مراجعة شهر أكتوبر",
          description: "",
          youtubeUrl: "https://youtu.be/Fn3I2bqnwOU",
          videoUrl: "https://youtu.be/Fn3I2bqnwOU",
          exam1: false,
          exam1Key: "",
          exam1Title: "",
          homeworkEnabled: false,
          homeworkKey: "",
          courseLectureKey: "second-october-review",
        };
        const octoberReviewIndex = lessons.findIndex(
          (lesson) => lesson?.id === "second-october-review" || lesson?.courseLectureKey === "second-october-review"
        );
        if (octoberReviewIndex >= 0) {
          lessons[octoberReviewIndex] = { ...lessons[octoberReviewIndex], ...octoberReviewLesson };
        } else {
          lessons.push(octoberReviewLesson);
        }
      }

      return {
        ...course,
        lessons,
      };
    }

    return course;
  }

  /*
    ============================
    تجهيز محتوى تالتة ثانوي
    ============================
  */

  function prepareThirdSecondaryCourse(
    course
  ) {
    if (
      !course ||
      !THIRD_SECONDARY_COURSE_IDS.has(
        course.id
      )
    ) {
      return course;
    }

    let lessons =
      Array.isArray(
        course.lessons
      )
        ? [...course.lessons]
        : [];

    if (course.id === "third-month-3-course") {
      return {
        ...course,
        lessons: [
          {
            ...THIRD_NINTH_LECTURE,
            courseLectureKey: "third-lecture-9",
          },
          {
            ...THIRD_TENTH_LECTURE,
            courseLectureKey: "third-lecture-10",
          },
          {
            ...THIRD_ELEVENTH_LECTURE,
            courseLectureKey: "third-lecture-11",
          },
          {
            ...THIRD_TWELFTH_LECTURE,
            courseLectureKey: "third-lecture-12",
          },
        ],
      };
    }

    if (course.id === "third-month-4-course") {
      return {
        ...course,
        lessons: [
          {
            ...THIRD_THIRTEENTH_LECTURE,
            courseLectureKey: "third-lecture-13",
          },
          {
            ...THIRD_FOURTEENTH_LECTURE,
            courseLectureKey: "third-lecture-14",
          },
          {
            ...THIRD_FIFTEENTH_LECTURE,
          },
          {
            ...THIRD_FIFTEENTH_PART_2_LECTURE,
          },
          {
            ...THIRD_FIFTEENTH_PROSE_LECTURE,
          },
        ],
      };
    }

    if (
      course.id ===
      "third-month-2-course"
    ) {
      return {
        ...course,
        lessons: [
          {
            ...THIRD_FIFTH_LECTURE,
            courseLectureKey:
              "third-lecture-5",
          },
          {
            ...THIRD_SIXTH_LECTURE,
            courseLectureKey:
              "third-lecture-6",
          },
          {
            ...THIRD_SEVENTH_LECTURE,
            courseLectureKey: "third-lecture-7",
          },
          {
            id: "october-review",
            title: "مراجعة شهر أكتوبر",
            description: "على جميع ما سبق شرحه",
            youtubeUrl: "https://youtu.be/ZFoRtWQotiE",
            videoUrl: "https://youtu.be/ZFoRtWQotiE",
            exam1: false,
            exam1Key: "",
            exam1Title: "",
            homeworkEnabled: false,
            courseLectureKey: "third-october-review",
          },
          {
            ...THIRD_EIGHTH_LECTURE,
            courseLectureKey: "third-lecture-8",
          },
        ],
      };
    }

    /*
      المحاضرة الأولى
      وربط امتحانها
    */
    if (lessons.length > 0) {
      lessons[0] = {
        ...lessons[0],

        id:
          lessons[0].id ||
          "lesson-1",

        exam1: true,

        exam1Key:
          THIRD_LECTURE_1_EXAM_KEY,

        exam1Title:
          "امتحان المحاضرة الأولى",
      };
    }

    /*
      ============================
      المحاضرة الثانية
      ============================
    */

    const secondLessonIndex =
      lessons.findIndex(
        (lesson) =>
          lesson?.id ===
            "lesson-2" ||
          lesson?.courseLectureKey ===
            "third-lecture-2"
      );

    if (
      secondLessonIndex >= 0
    ) {
      lessons[
        secondLessonIndex
      ] = {
        ...lessons[
          secondLessonIndex
        ],

        ...THIRD_SECOND_LECTURE,

        courseLectureKey:
          "third-lecture-2",

        exam1: true,

        exam1Key:
          THIRD_LECTURE_2_EXAM_KEY,

        exam1Title:
          "امتحان المحاضرة الثانية",
      };
    } else {
      lessons.push({
        ...THIRD_SECOND_LECTURE,

        courseLectureKey:
          "third-lecture-2",

        exam1: true,

        exam1Key:
          THIRD_LECTURE_2_EXAM_KEY,

        exam1Title:
          "امتحان المحاضرة الثانية",
      });
    }

    /*
      ============================
      المحاضرة الثالثة
      ============================
    */

    const thirdLessonIndex =
      lessons.findIndex(
        (lesson) =>
          lesson?.id ===
            "lesson-3" ||
          lesson?.courseLectureKey ===
            "third-lecture-3"
      );

    if (
      thirdLessonIndex >= 0
    ) {
      lessons[
        thirdLessonIndex
      ] = {
        ...lessons[
          thirdLessonIndex
        ],

        ...THIRD_THIRD_LECTURE,

        courseLectureKey:
          "third-lecture-3",

        exam1: true,

        exam1Key:
          THIRD_LECTURE_3_EXAM_KEY,

        exam1Title:
          "امتحان المحاضرة الثالثة",
      };
    } else {
      lessons.push({
        ...THIRD_THIRD_LECTURE,

        courseLectureKey:
          "third-lecture-3",

        exam1: true,

        exam1Key:
          THIRD_LECTURE_3_EXAM_KEY,

        exam1Title:
          "امتحان المحاضرة الثالثة",
      });
    }

    /*
      ============================
      المحاضرة الرابعة
      ============================
    */

    const fourthLessonIndex =
      lessons.findIndex(
        (lesson) =>
          lesson?.id ===
            "lesson-4" ||
          lesson?.courseLectureKey ===
            "third-lecture-4"
      );

    if (
      fourthLessonIndex >= 0
    ) {
      lessons[
        fourthLessonIndex
      ] = {
        ...lessons[
          fourthLessonIndex
        ],

        ...THIRD_FOURTH_LECTURE,

        courseLectureKey:
          "third-lecture-4",
      };
    } else {
      lessons.push({
        ...THIRD_FOURTH_LECTURE,

        courseLectureKey:
          "third-lecture-4",
      });
    }

    if (
      course.id ===
      "third-term-course"
    ) {
      const fifthLessonIndex =
        lessons.findIndex(
          (lesson) =>
            lesson?.id ===
              "lesson-5" ||
            lesson?.courseLectureKey ===
              "third-lecture-5"
        );

      if (
        fifthLessonIndex >= 0
      ) {
        lessons[
          fifthLessonIndex
        ] = {
          ...lessons[
            fifthLessonIndex
          ],
          ...THIRD_FIFTH_LECTURE,
          courseLectureKey:
            "third-lecture-5",
        };
      } else {
        lessons.push({
          ...THIRD_FIFTH_LECTURE,
          courseLectureKey:
            "third-lecture-5",
        });
      }
    }

    if (course.id === "third-term-course") {
      const sixthLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-6" || lesson?.courseLectureKey === "third-lecture-6");
      if (sixthLessonIndex >= 0) lessons[sixthLessonIndex] = { ...lessons[sixthLessonIndex], ...THIRD_SIXTH_LECTURE, exam1: false, exam1Key: "", exam1Title: "", courseLectureKey: "third-lecture-6" };
      else lessons.push({ ...THIRD_SIXTH_LECTURE, exam1: false, exam1Key: "", exam1Title: "", courseLectureKey: "third-lecture-6" });

      // المحاضرة السابعة: فيديو فقط بدون امتحان أو واجب أو قفل سابق.
      const seventhLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-7" || lesson?.courseLectureKey === "third-lecture-7");
      if (seventhLessonIndex >= 0) lessons[seventhLessonIndex] = { ...lessons[seventhLessonIndex], ...THIRD_SEVENTH_LECTURE };
      else lessons.push({ ...THIRD_SEVENTH_LECTURE });

      // المحاضرة الثامنة: امتحان أولًا، ثم الفيديو، ثم واجب بعد 30%، ثم فيديو الواجب بعد التسليم.
      const eighthThirdLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-8" || lesson?.courseLectureKey === "third-lecture-8");
      if (eighthThirdLessonIndex >= 0) lessons[eighthThirdLessonIndex] = { ...lessons[eighthThirdLessonIndex], ...THIRD_EIGHTH_LECTURE, courseLectureKey: "third-lecture-8" };
      else lessons.push({ ...THIRD_EIGHTH_LECTURE, courseLectureKey: "third-lecture-8" });

      // المحاضرة التاسعة: امتحان أولًا، ثم الفيديو، وبعد 30% يفتح فيديو الواجب.
      const ninthThirdLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-9" || lesson?.courseLectureKey === "third-lecture-9");
      if (ninthThirdLessonIndex >= 0) lessons[ninthThirdLessonIndex] = { ...lessons[ninthThirdLessonIndex], ...THIRD_NINTH_LECTURE, courseLectureKey: "third-lecture-9" };
      else lessons.push({ ...THIRD_NINTH_LECTURE, courseLectureKey: "third-lecture-9" });

      // المحاضرة العاشرة: واجب بعد 30%، وفيديو الواجب يفتح بعد تسليم الواجب.
      const tenthThirdLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-10" || lesson?.courseLectureKey === "third-lecture-10");
      if (tenthThirdLessonIndex >= 0) lessons[tenthThirdLessonIndex] = { ...lessons[tenthThirdLessonIndex], ...THIRD_TENTH_LECTURE, courseLectureKey: "third-lecture-10" };
      else lessons.push({ ...THIRD_TENTH_LECTURE, courseLectureKey: "third-lecture-10" });

      // المحاضرة الحادية عشر: امتحان أولًا، ثم الفيديو، ثم واجب بعد 30%، وفيديو الواجب بعد التسليم.
      const eleventhThirdLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-11" || lesson?.courseLectureKey === "third-lecture-11");
      if (eleventhThirdLessonIndex >= 0) lessons[eleventhThirdLessonIndex] = { ...lessons[eleventhThirdLessonIndex], ...THIRD_ELEVENTH_LECTURE, courseLectureKey: "third-lecture-11" };
      else lessons.push({ ...THIRD_ELEVENTH_LECTURE, courseLectureKey: "third-lecture-11" });

      // المحاضرة الثانية عشرة: امتحان أولًا، ثم الفيديو، ثم واجب بعد 30% ثم فيديو الواجب بعد التسليم
      const twelfthThirdLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-12" || lesson?.courseLectureKey === "third-lecture-12");
      if (twelfthThirdLessonIndex >= 0) lessons[twelfthThirdLessonIndex] = { ...lessons[twelfthThirdLessonIndex], ...THIRD_TWELFTH_LECTURE, courseLectureKey: "third-lecture-12" };
      else lessons.push({ ...THIRD_TWELFTH_LECTURE, courseLectureKey: "third-lecture-12" });

      // المحاضرة الثالثة عشرة: امتحان أولًا، ثم الفيديو، ثم واجب بعد 30% ثم فيديو الواجب بعد التسليم
      const thirteenthThirdLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-13" || lesson?.courseLectureKey === "third-lecture-13");
      if (thirteenthThirdLessonIndex >= 0) lessons[thirteenthThirdLessonIndex] = { ...lessons[thirteenthThirdLessonIndex], ...THIRD_THIRTEENTH_LECTURE, courseLectureKey: "third-lecture-13" };
      else lessons.push({ ...THIRD_THIRTEENTH_LECTURE, courseLectureKey: "third-lecture-13" });

      // المحاضرة الرابعة عشرة: امتحان أولًا، ثم الفيديو، ثم واجب بعد 30% ثم فيديو الواجب بعد التسليم
      const fourteenthThirdLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-14" || lesson?.courseLectureKey === "third-lecture-14");
      if (fourteenthThirdLessonIndex >= 0) lessons[fourteenthThirdLessonIndex] = { ...lessons[fourteenthThirdLessonIndex], ...THIRD_FOURTEENTH_LECTURE, courseLectureKey: "third-lecture-14" };
      else lessons.push({ ...THIRD_FOURTEENTH_LECTURE, courseLectureKey: "third-lecture-14" });

      // المحاضرة الخامسة عشرة (جزءان): بدون امتحان أو واجب
      const fifteenthThirdLessonIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-15" || lesson?.courseLectureKey === "third-lecture-15");
      if (fifteenthThirdLessonIndex >= 0) lessons[fifteenthThirdLessonIndex] = { ...lessons[fifteenthThirdLessonIndex], ...THIRD_FIFTEENTH_LECTURE };
      else lessons.push({ ...THIRD_FIFTEENTH_LECTURE });
      const fifteenthPart2ThirdIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-15-part-2" || lesson?.courseLectureKey === "third-lecture-15-part-2");
      if (fifteenthPart2ThirdIndex >= 0) lessons[fifteenthPart2ThirdIndex] = { ...lessons[fifteenthPart2ThirdIndex], ...THIRD_FIFTEENTH_PART_2_LECTURE };
      else lessons.push({ ...THIRD_FIFTEENTH_PART_2_LECTURE });
      const fifteenthProseThirdIndex = lessons.findIndex((lesson) => lesson?.id === "lesson-15-prose" || lesson?.courseLectureKey === "third-lecture-15-prose");
      if (fifteenthProseThirdIndex >= 0) lessons[fifteenthProseThirdIndex] = { ...lessons[fifteenthProseThirdIndex], ...THIRD_FIFTEENTH_PROSE_LECTURE };
      else lessons.push({ ...THIRD_FIFTEENTH_PROSE_LECTURE });

      // مراجعة شهر أكتوبر: تفتح مباشرة دون امتحان أو واجب.
      const octoberReviewIndex = lessons.findIndex(
        (lesson) =>
          lesson?.id === "october-review" ||
          lesson?.courseLectureKey === "third-october-review"
      );
      const octoberReviewLesson = {
        id: "october-review",
        title: "مراجعة شهر أكتوبر",
        description: "على جميع ما سبق شرحه",
        youtubeUrl: "https://youtu.be/ZFoRtWQotiE",
        videoUrl: "https://youtu.be/ZFoRtWQotiE",
        exam1: false,
        exam1Key: "",
        exam1Title: "",
        homeworkEnabled: false,
        courseLectureKey: "third-october-review",
      };
      if (octoberReviewIndex >= 0) {
        lessons[octoberReviewIndex] = {
          ...lessons[octoberReviewIndex],
          ...octoberReviewLesson,
        };
      } else {
        lessons.push(octoberReviewLesson);
      }

      // المحاضرات الثامنة ثم التاسعة ثم العاشرة تكون دائمًا آخر عناصر الكورس.
      for (const lectureNumber of ["8", "9", "10", "11", "12", "13", "14", "15", "15-part-2", "15-prose"]) {
        const lastIndex = lessons.findIndex((lesson) => lesson?.id === `lesson-${lectureNumber}` || lesson?.courseLectureKey === `third-lecture-${lectureNumber}`);
        if (lastIndex >= 0 && lastIndex !== lessons.length - 1) {
          const [movedLesson] = lessons.splice(lastIndex, 1);
          lessons.push(movedLesson);
        }
      }
    }

    return {
      ...course,
      lessons,
    };
  }

  /*
    ============================
    مزامنة واجبات الأونلاين مع الداش بورد
    ============================

    أي واجب مفعّل داخل أي محاضرة يتم تسجيله تلقائيًا
    في homeworkCatalog بدون تغيير نظام الواجب نفسه.
  */
  useEffect(() => {
    if (!Array.isArray(courses) || courses.length === 0) {
      return;
    }

    const normalizeCatalogGrade = (grade = "") =>
      String(grade)
        .replace(/^الصف\s+/, "")
        .trim();

    const syncOnlineHomeworkCatalog = async () => {
      const writes = [];
      const seenHomeworkIds = new Set();

      courses.forEach((course) => {
        const lessons = Array.isArray(course?.lessons)
          ? course.lessons
          : [];

        lessons.forEach((lesson, index) => {
          if (lesson?.homeworkEnabled !== true) {
            return;
          }

          const lessonId = lesson?.id || `lesson-${index + 1}`;
          const homeworkId =
            lesson?.homeworkKey ||
            `${course?.id || "course"}-${lessonId}-homework`;

          if (seenHomeworkIds.has(homeworkId)) {
            return;
          }
          seenHomeworkIds.add(homeworkId);

          const homeworkTitle =
            lesson?.homeworkTitle ||
            `واجب ${lesson?.title || `المحاضرة ${index + 1}`}`;

          writes.push(
            setDoc(
              doc(db, "homeworkCatalog", homeworkId),
              {
                id: homeworkId,
                title: homeworkTitle,
                grade: normalizeCatalogGrade(course?.grade || ""),
                studentType: "online",
                centerOnly: false,
                courseId: course?.id || "",
                courseTitle: course?.title || "",
                lessonId,
                lessonTitle: lesson?.title || "",
                videoOnly: lesson?.homeworkVideoOnly === true,
                active: true,
                source: "platform",
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            )
          );
        });
      });

      // فيديو واجب الأدب في عصر صدر الإسلام: يظهر في قسم تسليم الواجب لطلاب السنتر فقط.
      writes.push(
        setDoc(
          doc(db, "homeworkCatalog", "first-secondary-center-islamic-literature-homework-video"),
          {
            id: "first-secondary-center-islamic-literature-homework-video",
            title: "واجب سنتر الأدب في عصر صدر الإسلام",
            grade: "الأول الثانوي",
            studentType: "center",
            centerOnly: true,
            targetAudience: "center",
            courseId: "first-month-2-course",
            courseTitle: "كورس الشهر الثاني - الصف الأول الثانوي",
            lessonId: "lesson-6",
            lessonTitle: "المحاضرة السادسة الأدب في عصر صدر الإسلام وحل تدريبات الدرس",
            videoOnly: true,
            homeworkVideoOnly: true,
            videoId: "Q6ADoI9RUNU",
            videoUrl: "https://youtu.be/Q6ADoI9RUNU?si=uK84k5nSiUMAIFtP",
            homeworkVideoUrl: "https://youtu.be/Q6ADoI9RUNU?si=uK84k5nSiUMAIFtP",
            youtubeUrl: "https://youtu.be/Q6ADoI9RUNU?si=uK84k5nSiUMAIFtP",
            active: true,
            isPublished: true,
            source: "platform-center-homework",
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        )
      );

      if (writes.length > 0) {
        try {
          await Promise.all(writes);
        } catch (error) {
          console.error(
            "Error syncing online homework catalog:",
            error
          );
        }
      }
    };

    syncOnlineHomeworkCatalog();
  }, [courses]);

  /*
    ============================
    تحميل الكورسات
    ============================
  */

  useEffect(() => {
    setIsLoading(true);
    setCoursesError("");

    const coursesReference =
      collection(
        db,
        "courses"
      );

    const unsubscribe =
      onSnapshot(
        coursesReference,

        (snapshot) => {
          const loadedCourses =
            snapshot.docs.map(
              (
                courseDocument
              ) => {
                const courseData =
                  courseDocument.data();

                const savedLessons =
                  Array.isArray(
                    courseData.lessons
                  )
                    ? courseData.lessons
                    : [];

                let normalizedLessons =
                  [];

                if (
                  savedLessons.length >
                  0
                ) {
                  normalizedLessons =
                    savedLessons.map(
                      (
                        lesson,
                        index
                      ) => ({
                        ...lesson,

                        id:
                          lesson.id ||
                          `lesson-${
                            index + 1
                          }`,

                        title:
                          lesson.title ||
                          `المحاضرة ${
                            index + 1
                          }`,

                        description:
                          lesson.description ||
                          "",

                        youtubeUrl:
                          lesson.youtubeUrl ||
                          lesson.videoUrl ||
                          "",

                        videoUrl:
                          lesson.videoUrl ||
                          lesson.youtubeUrl ||
                          "",

                        pdfUrl:
                          lesson.pdfUrl ||
                          "",

                        duration:
                          lesson.duration ||
                          "",

                        homeworkKey:
                          lesson.homeworkKey ||
                          "",

                        homeworkEnabled:
                          lesson.homeworkEnabled ===
                          true,

                        homeworkTitle:
                          lesson.homeworkTitle ||
                          "واجب المحاضرة",

                        homeworkUrl:
                          lesson.homeworkUrl ||
                          lesson.homeworkPdfUrl ||
                          "",

                        homeworkPdfUrl:
                          lesson.homeworkPdfUrl ||
                          lesson.homeworkUrl ||
                          "",

                        homeworkSolutionUrl:
                          lesson.homeworkSolutionUrl ||
                          lesson.solutionVideoUrl ||
                          "",

                        solutionVideoUrl:
                          lesson.solutionVideoUrl ||
                          lesson.homeworkSolutionUrl ||
                          "",
                      })
                    );
                } else {
                  const topVideo =
                    courseData.youtubeUrl ||
                    courseData.videoUrl ||
                    "";

                  const topPdf =
                    courseData.pdfUrl ||
                    "";

                  const topHomework =
                    courseData.homeworkUrl ||
                    courseData.homeworkPdfUrl ||
                    "";

                  const topSolution =
                    courseData.homeworkSolutionUrl ||
                    courseData.solutionVideoUrl ||
                    "";

                  const hasOldContent =
                    hasValue(
                      topVideo
                    ) ||
                    hasValue(
                      topPdf
                    ) ||
                    hasValue(
                      topHomework
                    ) ||
                    hasValue(
                      topSolution
                    );

                  if (
                    hasOldContent
                  ) {
                    normalizedLessons =
                      [
                        {
                          id:
                            "lesson-1",

                          title:
                            courseData.lessonTitle ||
                            "المحاضرة الأولى",

                          description:
                            courseData.lessonDescription ||
                            "",

                          youtubeUrl:
                            topVideo,

                          videoUrl:
                            topVideo,

                          pdfUrl:
                            topPdf,

                          duration:
                            courseData.duration ||
                            "",

                          homeworkUrl:
                            topHomework,

                          homeworkPdfUrl:
                            topHomework,

                          homeworkSolutionUrl:
                            topSolution,

                          solutionVideoUrl:
                            topSolution,

                          homeworkKey:
                            courseData.homeworkKey ||
                            "",
                        },
                      ];
                  }
                }

                const normalizedCourse = {
                  id:
                    courseDocument.id,

                  ...courseData,

                  lessons:
                    normalizedLessons,
                };

                const courseWithFirstAndSecondContent =
                  prepareFirstAndSecondSecondaryCourse(
                    normalizedCourse
                  );

                return prepareThirdSecondaryCourse(
                  courseWithFirstAndSecondContent
                );
              }
            );

          // كورس الشهر الثاني لأولى ثانوي يظهر حتى لو لم يُنشأ مستنده في Firebase بعد.
          const firstMonthOneCourse =
            loadedCourses.find(
              (course) => course.id === "first-month-course"
            );

          const firstMonthTwoExists =
            loadedCourses.some(
              (course) => course.id === "first-month-2-course"
            );

          const firstMonthTwoCourse =
            firstMonthTwoExists
              ? null
              : {
                  id: "first-month-2-course",
                  title: "كورس الشهر الثاني - الصف الأول الثانوي",
                  grade: "الأول الثانوي",
                  description: "شرح الشهر الثاني للصف الأول الثانوي مع التدريبات والاختبارات.",
                  price: firstMonthOneCourse?.price ?? 100,
                  active: true,
                  isPublished: true,
                  status: "active",
                  // الشهر الثاني لأولى ثانوي يحتوي المحاضرتين الخامسة والسادسة.
                  lessons: [
                    {
                      ...FIRST_SECONDARY_FIFTH_LECTURE,
                      courseLectureKey: "first-secondary-lecture-5",
                    },
                    {
                      ...FIRST_SECONDARY_SIXTH_LECTURE,
                      courseLectureKey: "first-secondary-lecture-6",
                    },
                    {
                      ...FIRST_SECONDARY_SEVENTH_LECTURE,
                      courseLectureKey: "first-secondary-lecture-7",
                    },
                    {
                      ...FIRST_SECONDARY_EIGHTH_LECTURE,
                      courseLectureKey: "first-secondary-lecture-8",
                    },
                  ],
                };

          const firstMonthThreeExists =
            loadedCourses.some(
              (course) => course.id === "first-month-3-course"
            );

          const firstMonthThreeCourse =
            firstMonthThreeExists
              ? null
              : {
                  id: "first-month-3-course",
                  title: "كورس الشهر الثالث - الصف الأول الثانوي",
                  grade: "الأول الثانوي",
                  description: "شرح الشهر الثالث للصف الأول الثانوي مع التدريبات والاختبارات.",
                  price: firstMonthOneCourse?.price ?? 100,
                  active: true,
                  isPublished: true,
                  status: "active",
                  lessons: [
                    {
                      ...FIRST_SECONDARY_NINTH_LECTURE,
                      courseLectureKey: "first-secondary-lecture-9",
                    },
                    {
                      ...FIRST_SECONDARY_TENTH_LECTURE,
                      courseLectureKey: "first-secondary-lecture-10",
                    },
                    {
                      ...FIRST_NOVEMBER_REVIEW_VIDEO,
                    },
                    {
                      ...FIRST_NOVEMBER_REVIEW_BOOKLET,
                    },
                  ],
                };

          const firstFinalRevisionExists =
            loadedCourses.some(
              (course) => course.id === "first-final-revision-course"
            );

          const firstFinalRevisionCourse =
            firstFinalRevisionExists
              ? null
              : {
                  id: "first-final-revision-course",
                  title: "المراجعة النهائية",
                  grade: "الأول الثانوي",
                  description: "كورس المراجعات النهائية للصف الأول الثانوي.",
                  price: firstMonthOneCourse?.price ?? 100,
                  active: true,
                  isPublished: true,
                  status: "active",
                  lessons: [
                    {
                      ...FIRST_FINAL_REVISION_LECTURE_1,
                    },
                    {
                      ...FIRST_FINAL_REVISION_LECTURE_2,
                    },
                  ],
                };

          const secondMonthOneCourse =
            loadedCourses.find(
              (course) =>
                course.id ===
                "second-month-course"
            );

          const secondMonthTwoExists =
            loadedCourses.some(
              (course) =>
                course.id ===
                "second-month-2-course"
            );

          const secondMonthTwoCourse =
            secondMonthTwoExists
              ? null
              : {
                  id: "second-month-2-course",
                  title: "كورس الشهر الثاني - الصف الثاني الثانوي",
                  grade: "الثاني الثانوي",
                  description: "كورس الشهر الثاني للصف الثاني الثانوي.",
                  price: secondMonthOneCourse?.price ?? 150,
                  active: true,
                  isPublished: true,
                  status: "active",
                  lessons: [
                    {
                      id: "second-october-review",
                      title: "مراجعة شهر أكتوبر",
                      description: "",
                      youtubeUrl: "https://youtu.be/Fn3I2bqnwOU",
                      videoUrl: "https://youtu.be/Fn3I2bqnwOU",
                      exam1: false,
                      exam1Key: "",
                      exam1Title: "",
                      homeworkEnabled: false,
                      homeworkKey: "",
                      courseLectureKey: "second-october-review",
                    },
                  ],
                };

          const secondMonthThreeExists =
            loadedCourses.some(
              (course) => course.id === "second-month-3-course"
            );

          const secondMonthThreeCourse =
            secondMonthThreeExists
              ? null
              : {
                  id: "second-month-3-course",
                  title: "كورس الشهر الثالث - الصف الثاني الثانوي",
                  grade: "الثاني الثانوي",
                  description: "كورس الشهر الثالث للصف الثاني الثانوي.",
                  price: secondMonthOneCourse?.price ?? 150,
                  active: true,
                  isPublished: true,
                  status: "active",
                  lessons: [
                    {
                      ...SECOND_SECONDARY_NINTH_LECTURE,
                      courseLectureKey: "second-secondary-lecture-9",
                    },
                    {
                      ...SECOND_SECONDARY_TENTH_LECTURE,
                      courseLectureKey: "second-secondary-lecture-10",
                    },
                    {
                      ...SECOND_SECONDARY_ELEVENTH_LECTURE,
                      courseLectureKey: "second-secondary-lecture-11",
                    },
                    {
                      ...SECOND_SECONDARY_TWELFTH_LECTURE,
                      courseLectureKey: "second-secondary-lecture-12",
                    },
                  ],
                };

          const thirdMonthOneCourse =
            loadedCourses.find(
              (course) =>
                course.id ===
                "third-month-course"
            );

          const thirdMonthTwoExists =
            loadedCourses.some(
              (course) =>
                course.id ===
                "third-month-2-course"
            );

          const thirdMonthTwoCourse =
            thirdMonthTwoExists
              ? null
              : prepareThirdSecondaryCourse({
                  id:
                    "third-month-2-course",
                  title:
                    "كورس الشهر الثاني - الصف الثالث الثانوي",
                  grade:
                    "الصف الثالث الثانوي",
                  description:
                    "كورس الشهر الثاني للصف الثالث الثانوي.",
                  price:
                    thirdMonthOneCourse?.price ??
                    150,
                  active: true,
                  isPublished: true,
                  status:
                    "active",
                  lessons: [],
                });

          const thirdMonthThreeExists =
            loadedCourses.some(
              (course) =>
                course.id ===
                "third-month-3-course"
            );

          const thirdMonthThreeCourse =
            thirdMonthThreeExists
              ? null
              : prepareThirdSecondaryCourse({
                  id: "third-month-3-course",
                  title: "كورس الشهر الثالث - الصف الثالث الثانوي",
                  grade: "الصف الثالث الثانوي",
                  description: "كورس الشهر الثالث للصف الثالث الثانوي.",
                  price: thirdMonthOneCourse?.price ?? 150,
                  active: true,
                  isPublished: true,
                  status: "active",
                  lessons: [],
                });

          const secondTermTwoExists =
            loadedCourses.some(
              (course) => course.id === "second-term-2-course"
            );

          const secondTermTwoCourse =
            secondTermTwoExists
              ? null
              : {
                  id: "second-term-2-course",
                  title: "كورس الترم الثاني - الصف الثاني الثانوي",
                  grade: "الثاني الثانوي",
                  description: "كورس الترم الثاني للصف الثاني الثانوي.",
                  price: 400,
                  active: true,
                  isPublished: true,
                  status: "active",
                  lessons: [],
                };

          const secondMonthFourExists =
            loadedCourses.some(
              (course) => course.id === "second-month-4-course"
            );

          const secondMonthFourCourse =
            secondMonthFourExists
              ? null
              : {
                  id: "second-month-4-course",
                  title: "كورس الشهر الرابع - الصف الثاني الثانوي",
                  grade: "الثاني الثانوي",
                  description: "كورس الشهر الرابع للصف الثاني الثانوي.",
                  price: secondMonthOneCourse?.price ?? 150,
                  active: true,
                  isPublished: true,
                  status: "active",
                  lessons: [
                    {
                      ...SECOND_SECONDARY_THIRTEENTH_LECTURE,
                      courseLectureKey: "second-secondary-lecture-13",
                    },
                    {
                      ...SECOND_SECONDARY_FOURTEENTH_LECTURE,
                    },
                  ],
                };

          const thirdMonthFourExists =
            loadedCourses.some(
              (course) =>
                course.id ===
                "third-month-4-course"
            );

          const thirdMonthFourCourse =
            thirdMonthFourExists
              ? null
              : prepareThirdSecondaryCourse({
                  id: "third-month-4-course",
                  title: "كورس الشهر الرابع - الصف الثالث الثانوي",
                  grade: "الصف الثالث الثانوي",
                  description: "كورس الشهر الرابع للصف الثالث الثانوي.",
                  price: thirdMonthOneCourse?.price ?? 150,
                  active: true,
                  isPublished: true,
                  status: "active",
                  lessons: [],
                });

          setCourses([
            ...loadedCourses.filter(
              (course) =>
                course.id !==
                SECOND_FREE_INTRO_COURSE.id
            ),
            ...(firstMonthTwoCourse
              ? [firstMonthTwoCourse]
              : []),
            ...(firstMonthThreeCourse
              ? [firstMonthThreeCourse]
              : []),
            ...(firstFinalRevisionCourse
              ? [firstFinalRevisionCourse]
              : []),
            ...(secondMonthTwoCourse
              ? [secondMonthTwoCourse]
              : []),
            ...(secondMonthThreeCourse
              ? [secondMonthThreeCourse]
              : []),
            ...(thirdMonthTwoCourse
              ? [
                  thirdMonthTwoCourse,
                ]
              : []),
            ...(thirdMonthThreeCourse
              ? [thirdMonthThreeCourse]
              : []),
            ...(thirdMonthFourCourse
              ? [thirdMonthFourCourse]
              : []),
            ...(secondMonthFourCourse
              ? [secondMonthFourCourse]
              : []),
            ...(secondTermTwoCourse
              ? [secondTermTwoCourse]
              : []),
            SECOND_FREE_INTRO_COURSE,
          ]);

          setIsLoading(false);
        },

        (error) => {
          console.error(
            "Error loading courses:",
            error
          );

          setCoursesError(
            "تعذر تحميل الكورسات حاليًا."
          );

          setIsLoading(false);
        }
      );

    return () =>
      unsubscribe();
  }, []);

  /*
    ============================
    تحميل بيانات الطالب
    ============================
  */

  useEffect(() => {
    if (!studentUid) {
      setStudentData(
        currentStudent ||
          null
      );

      return undefined;
    }

    const studentReference =
      doc(
        db,
        "students",
        studentUid
      );

    const unsubscribe =
      onSnapshot(
        studentReference,

        (
          studentSnapshot
        ) => {
          if (
            studentSnapshot.exists()
          ) {
            setStudentData({
              uid:
                studentSnapshot.id,

              ...studentSnapshot.data(),
            });
          }
        },

        (error) => {
          console.error(
            "Error loading student:",
            error
          );
        }
      );

    return () =>
      unsubscribe();
  }, [
    studentUid,
    currentStudent,
  ]);

  /*
    ============================
    تحديث selectedCourse
    ============================
  */

  useEffect(() => {
    if (!selectedCourse) {
      return;
    }

    const updatedCourse =
      courses.find(
        (course) =>
          course.id ===
          selectedCourse.id
      );
      if (updatedCourse) {
      setSelectedCourse(
        updatedCourse
      );
    }
  }, [courses]);

  /*
    ============================
    كورسات السنة فقط
    ============================
  */

  const visibleCourses =
    useMemo(() => {
      const filteredCourses = courses.filter(
        (course) => {
          const belongsToStudentGrade =
            normalizeGrade(
              course.grade
            ) ===
            normalizeGrade(
              studentGrade
            );

          const isLocalPreview =
            window.location
              .hostname ===
              "localhost" ||
            window.location
              .hostname ===
              "127.0.0.1";

          const isAvailableOnline =
            course.active !==
              false &&
            course.isPublished !==
              false &&
            course.status !==
              "hidden";

          const isHiddenLegacyFreeCourse =
            HIDDEN_LEGACY_FREE_COURSE_IDS.has(
              course.id
            );

          return (
            !isHiddenLegacyFreeCourse &&
            belongsToStudentGrade &&
            (
              isLocalPreview ||
              isAvailableOnline
            )
          );
        }
      ).sort(
        (a, b) => {
          const normalizedStudentGrade =
            normalizeGrade(studentGrade);

          if (
            normalizedStudentGrade ===
            normalizeGrade("الأول الثانوي")
          ) {
            const firstOrder = {
              "first-final-revision-course": -1,
              "first-term-course": 0,
              "first-month-course": 1,
              "first-month-2-course": 2,
              "first-month-3-course": 3,
            };

            return (
              (firstOrder[a.id] ?? 99) -
              (firstOrder[b.id] ?? 99)
            );
          }

          if (
            normalizedStudentGrade ===
            normalizeGrade("الثاني الثانوي")
          ) {
            const secondOrder = {
              "second-term-course": 0,
              "second-term-2-course": 1,
              "second-month-course": 2,
              "second-month-2-course": 3,
              "second-month-3-course": 4,
              "second-month-4-course": 5,
              "second-free-intro-course": 6,
            };

            return (
              (secondOrder[a.id] ?? 99) -
              (secondOrder[b.id] ?? 99)
            );
          }

          if (
            normalizedStudentGrade ===
            normalizeGrade("الصف الثالث الثانوي")
          ) {
            const thirdOrder = {
              "third-term-course": 0,
              "third-month-course": 1,
              "third-month-2-course": 2,
              "third-month-3-course": 3,
              "third-month-4-course": 4,
            };

            return (
              (thirdOrder[a.id] ?? 99) -
              (thirdOrder[b.id] ?? 99)
            );
          }

          if (a.id === "second-free-intro-course") return 1;
          if (b.id === "second-free-intro-course") return -1;
          return 0;
        }
      );

      return filteredCourses;
    }, [
      courses,
      studentGrade,
    ]);

  /*
    ============================
    الصلاحيات
    ============================
  */

  function isPaidCourse(
    course
  ) {
    return (
      Number(
        course?.price
      ) > 0
    );
  }

  function getCourseAccess(
    course
  ) {
    if (!course) {
      return null;
    }

    return (
      studentData
        ?.courseAccess?.[
        course.id
      ] || null
    );
  }

  function hasComprehensiveCourseSubscription(course) {
    if (!course) {
      return false;
    }

    if (!isPaidCourse(course)) {
      return true;
    }

    const fullCourseAccessTypes = ["month", "term", "fullCourse", undefined];
    const courseAccess = getCourseAccess(course);
    const hasActiveFullAccess =
      courseAccess?.active === true &&
      fullCourseAccessTypes.includes(courseAccess.accessType);

    const savedSubscriptions = Array.isArray(studentData?.subscribedCourses)
      ? studentData.subscribedCourses
      : [];
    const matchingSubscription = savedSubscriptions.find((subscription) => {
      if (typeof subscription === "string") {
        return subscription === course.id;
      }
      return subscription?.id === course.id || subscription?.courseId === course.id;
    });
    const hasSavedFullSubscription =
      Boolean(matchingSubscription) &&
      (typeof matchingSubscription === "string" || matchingSubscription?.subscribed !== false) &&
      fullCourseAccessTypes.includes(
        typeof matchingSubscription === "string" ? undefined : matchingSubscription?.accessType
      );

    return hasActiveFullAccess || hasSavedFullSubscription;
  }

  function hasCourseAccess(
    course
  ) {
    if (!course) {
      return false;
    }

    if (
      !isPaidCourse(
        course
      )
    ) {
      return true;
    }

    return (
      getCourseAccess(
        course
      )?.active === true
    );
  }

  /*
    ============================
    هل الامتحان تم تسليمه؟
    ============================
  */

  function isExamCompleted(
    examId
  ) {
    if (!examId) {
      return false;
    }

    const savedAttempt =
      studentData
        ?.examAttempts?.[
        examId
      ];

    if (
      savedAttempt?.completed ===
      true
    ) {
      return true;
    }

    const examResults =
      Array.isArray(
        studentData?.examResults
      )
        ? studentData.examResults
        : [];

    return examResults.some(
      (savedResult) =>
        savedResult?.examId ===
          examId &&
        savedResult?.completed ===
          true
    );
  }

  /*
    ============================
    تقدم المحاضرة
    ============================
  */

  function getLessonProgress(
    courseId,
    lessonId
  ) {
    return (
      studentData
        ?.courseProgress?.[
        courseId
      ]?.lessons?.[
        lessonId
      ] || {}
    );
  }

  /*
    هل المحاضرة اتفتحت بكود محاضرة؟
  */

  function isLessonManuallyUnlocked(
    courseId,
    lessonId
  ) {
    const progress =
      getLessonProgress(
        courseId,
        lessonId
      );

    return (
      progress.manualUnlocked ===
        true ||
      progress.lessonCodeUnlocked ===
        true
    );
  }

  /*
    ============================
    صلاحية الاشتراك الأساسية

    الشهر = أول 4 محاضرات
    الترم = كل المحاضرات
    كود الحصة = المحاضرة المحددة
    ============================
  */

  function hasBasicLessonAccess(
    course,
    lesson
  ) {
    if (
      !course ||
      !lesson
    ) {
      return false;
    }

    // مراجعة أكتوبر متاحة مباشرة ولا تتطلب كود محاضرة.
    if (
      FIRST_SECONDARY_COURSE_IDS.has(course.id) &&
      (lesson.id === "first-october-review" || lesson.courseLectureKey === "first-october-review")
    ) {
      return true;
    }

    if (
      !isPaidCourse(
        course
      )
    ) {
      return true;
    }

    const access =
      getCourseAccess(
        course
      );

    if (
      !access?.active
    ) {
      return false;
    }

    if (
      access.accessType ===
        "term" ||
      access.accessType ===
        "fullCourse" ||
      !access.accessType
    ) {
      return true;
    }

    if (
      access.accessType ===
      "month"
    ) {
      const lessons =
        Array.isArray(
          course.lessons
        )
          ? course.lessons
          : [];

      const lessonIndex =
        lessons.findIndex(
          (
            courseLesson
          ) =>
            courseLesson?.id ===
            lesson.id
        );

      return (
        lessonIndex >= 0 &&
        lessonIndex < 4
      );
    }

    if (
      access.accessType ===
      "lesson"
    ) {
      if (
        access.lessonId ===
        lesson.id
      ) {
        return true;
      }

      if (
        Array.isArray(
          access.lessonIds
        ) &&
        access.lessonIds.includes(
          lesson.id
        )
      ) {
        return true;
      }
    }

    return false;
  }

  /*
    ============================
    صلاحية المحاضرة النهائية
    ============================
  */

  function hasLessonAccess(
    course,
    lesson
  ) {
    if (
      !course ||
      !lesson
    ) {
      return false;
    }

    // المحاضرة السابعة لا تحتاج كود تفعيل منفصل؛ يكفي اشتراك الكورس وتسليم الشامل.
    if (
      studentData?.studentType !== "center" &&
      THIRD_SECONDARY_COURSE_IDS.has(course.id) &&
      (lesson.id === "lesson-7" || lesson.courseLectureKey === "third-lecture-7") &&
      !(
        isExamCompleted("comprehensive-exam") ||
        isExamCompleted("thirdMonthComprehensiveExam") ||
        isExamCompleted("third-month-comprehensive")
      )
    ) {
      return false;
    }

    // المحاضرتان الثامنة والتاسعة في تالتة ثانوي: يكفي اشتراك الكورس.
    if (
      THIRD_SECONDARY_COURSE_IDS.has(course.id) &&
      (
        lesson.id === "lesson-8" ||
        lesson.courseLectureKey === "third-lecture-8" ||
        lesson.id === "lesson-9" ||
        lesson.courseLectureKey === "third-lecture-9" ||
        lesson.id === "lesson-10" ||
        lesson.courseLectureKey === "third-lecture-10" ||
        lesson.id === "lesson-11" ||
        lesson.courseLectureKey === "third-lecture-11" ||
        lesson.id === "lesson-12" ||
        lesson.courseLectureKey === "third-lecture-12" ||
        lesson.id === "lesson-13" ||
        lesson.courseLectureKey === "third-lecture-13" ||
        lesson.id === "lesson-14" ||
        lesson.courseLectureKey === "third-lecture-14" ||
        lesson.id === "lesson-15" ||
        lesson.courseLectureKey === "third-lecture-15" ||
        lesson.id === "lesson-15-part-2" ||
        lesson.courseLectureKey === "third-lecture-15-part-2" ||
        lesson.id === "lesson-15-prose" ||
        lesson.courseLectureKey === "third-lecture-15-prose"
      ) &&
      hasComprehensiveCourseSubscription(course)
    ) {
      return true;
    }

    // المحاضرات الخامسة والسادسة والسابعة في كورس تانية ثانوي:
    // الاشتراك الفعّال في الكورس يغني عن كود تفعيل المحاضرة.
    // يظل امتحان ما قبل المحاضرة السابعة شرطًا لفتح فيديو الشرح داخل openLesson.
    const isSecondSecondaryFifthSixthOrSeventhLesson =
      SECOND_SECONDARY_COURSE_IDS.has(course.id) &&
      (
        ["lesson-5", "lesson-6", "lesson-7", "lesson-8"].includes(String(lesson.id || "")) ||
        [
          "second-secondary-lecture-5",
          "second-secondary-lecture-6",
          "second-secondary-lecture-7",
          "second-secondary-lecture-8",
        ].includes(String(lesson.courseLectureKey || ""))
      );

    if (
      isSecondSecondaryFifthSixthOrSeventhLesson &&
      hasComprehensiveCourseSubscription(course)
    ) {
      return true;
    }

    const basicAccess =
      hasBasicLessonAccess(
        course,
        lesson
      );

    const manuallyUnlocked =
      isLessonManuallyUnlocked(
        course.id,
        lesson.id
      );

    if (
      basicAccess
    ) {
      return true;
    }

    if (
      manuallyUnlocked
    ) {
      return true;
    }

    return false;
  }

  function isLessonWatched(
    courseId,
    lessonId
  ) {
    const progress =
      getLessonProgress(
        courseId,
        lessonId
      );

    return (
      progress.videoWatched ===
        true ||
      Number(
        progress.watchedPercent
      ) >=
        REQUIRED_WATCH_PERCENT
    );
  }

  /*
    ============================
    هل الواجب اتسلم؟
    ============================
  */

  function isHomeworkSubmitted(
    course,
    lesson
  ) {
    if (
      !course ||
      !lesson
    ) {
      return false;
    }

    const progress =
      getLessonProgress(
        course.id,
        lesson.id
      );

    if (
      progress.homeworkSubmitted ===
        true ||
      progress.homeworkCompleted ===
        true ||
      progress.homeworkDone ===
        true ||
      progress.homeworkSolutionUnlocked ===
        true
    ) {
      return true;
    }

    const homeworkResults =
      Array.isArray(
        studentData?.homeworkResults
      )
        ? studentData.homeworkResults
        : [];

    return homeworkResults.some(
      (result) => {
        if (!result) {
          return false;
        }

        const resultCourseId =
          result.courseId ||
          result.courseID ||
          "";

        const resultLessonId =
          result.lessonId ||
          result.lessonID ||
          "";

        const completed =
          result.completed ===
            true ||
          result.submitted ===
            true ||
          result.homeworkSubmitted ===
            true;

        return (
          completed &&
          resultCourseId ===
            course.id &&
          resultLessonId ===
            lesson.id
        );
      }
    );
  }

  /*
    ============================
    السعر
    ============================
  */

  function getDisplayedPrice(
    price
  ) {
    const numericPrice =
      Number(price);

    if (
      price === "" ||
      price === null ||
      price === undefined ||
      Number.isNaN(
        numericPrice
      )
    ) {
      return "السعر غير محدد";
    }

    if (
      numericPrice === 0
    ) {
      return "0 جنيه — مجاني";
    }

    return `${numericPrice} جنيه`;
  }

  /*
    ============================
    واتساب
    ============================
  */

  function openCourseSubscription(
    course
  ) {
    const studentName =
      studentData?.fullName ||
      currentStudent?.fullName ||
      "طالب";

    const studentPhone =
      studentData?.studentPhone ||
      currentStudent?.studentPhone ||
      "";

    const message =
      encodeURIComponent(
        `السلام عليكم، أنا الطالب ${studentName}
رقم الهاتف: ${studentPhone}
السنة الدراسية: ${
          studentData?.grade ||
          currentStudent?.grade ||
          ""
        }
وأرغب في الاشتراك في كورس: ${
          course?.title ||
          "الكورس"
        }`
      );

    window.open(
      `https://wa.me/${platformWhatsAppNumber}?text=${message}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  /*
    ============================
    كتابة الأكواد
    ============================
  */

  function handleActivationCodeChange(
    courseId,
    value
  ) {
    setActivationCodes(
      (previousCodes) => ({
        ...previousCodes,

        [courseId]:
          value
            .toUpperCase()
            .replace(
              /\s/g,
              ""
            ),
      })
    );
  }

  function handleLessonCodeChange(
    lessonId,
    value
  ) {
    setLessonActivationCodes(
      (previousCodes) => ({
        ...previousCodes,

        [lessonId]:
          value
            .toUpperCase()
            .replace(
              /\s/g,
              ""
            ),
      })
    );
  }

  /*
    ============================
    التحقق من الكود
    ============================
  */

  function validateBasicCode({
    codeData,
    course,
    studentUid:
      codeStudentUid,
  }) {
    if (!codeData) {
      return {
        valid: false,
        message:
          "كود التفعيل غير موجود.",
      };
    }

    if (
      codeData.active ===
      false
    ) {
      return {
        valid: false,
        message:
          "كود التفعيل غير مفعل.",
      };
    }

    if (
      codeData.used === true ||
      codeData.isUsed === true
    ) {
      return {
        valid: false,
        message:
          "كود التفعيل مستخدم بالفعل.",
      };
    }

    if (
      codeData.courseId &&
      codeData.courseId !==
        course.id
    ) {
      return {
        valid: false,
        message:
          "كود التفعيل لا يخص هذا الكورس.",
      };
    }

    if (
      codeData.studentUid &&
      codeData.studentUid !==
        codeStudentUid
    ) {
      return {
        valid: false,
        message:
          "كود التفعيل مخصص لطالب آخر.",
      };
    }

    return {
      valid: true,
      message: "",
    };
  }

  /*
    ============================
    تفعيل شهر / ترم
    ============================
  */

  async function activateCourseCode(
    course
  ) {
    const enteredCode = (
      activationCodes[
        course.id
      ] || ""
    )
      .trim()
      .toUpperCase();

    if (!studentUid) {
      window.alert(
        "برجاء تسجيل الدخول أولًا."
      );
      return;
    }

    if (!enteredCode) {
      window.alert(
        "من فضلك اكتب كود التفعيل أولًا."
      );
      return;
    }

    setActivatingCourseId(
      course.id
    );

    try {
      const codeReference =
        doc(
          db,
          "accessCode",
          enteredCode
        );

      const studentReference =
        doc(
          db,
          "students",
          studentUid
        );

      await runTransaction(
        db,
        async (
          transaction
        ) => {
          const codeSnapshot =
            await transaction.get(
              codeReference
            );

          if (
            !codeSnapshot.exists()
          ) {
            throw new Error(
              "CODE_NOT_FOUND"
            );
          }

          const codeData =
            codeSnapshot.data();

          const studentSnapshot =
            await transaction.get(
              studentReference
            );

          if (
            !studentSnapshot.exists()
          ) {
            throw new Error(
              "STUDENT_NOT_FOUND"
            );
          }

          const savedStudent =
            studentSnapshot.data();

          const validation =
            validateBasicCode({
              codeData,
              course,
              studentUid,
            });

          if (
            !validation.valid
          ) {
            if (
              codeData.active ===
              false
            ) {
              throw new Error(
                "CODE_INACTIVE"
              );
            }

            if (
              codeData.used ===
                true ||
              codeData.isUsed ===
                true
            ) {
              throw new Error(
                "CODE_ALREADY_USED"
              );
            }

            if (
              codeData.courseId &&
              codeData.courseId !==
                course.id
            ) {
              throw new Error(
                "WRONG_COURSE"
              );
            }

            throw new Error(
              "INVALID_CODE"
            );
          }

          const accessType =
            codeData.accessType ||
            "fullCourse";

          if (
            accessType ===
            "lesson"
          ) {
            throw new Error(
              "LESSON_CODE_INSIDE"
            );
          }

          if (
            ![
              "month",
              "term",
              "fullCourse",
            ].includes(
              accessType
            )
          ) {
            throw new Error(
              "INVALID_ACCESS_TYPE"
            );
          }

          const now =
            Timestamp.now();

          const oldCourseAccess = {
            ...(savedStudent.courseAccess ||
              {}),
          };

          const oldAccess =
            oldCourseAccess[
              course.id
            ] || {};

          let finalAccessType =
            accessType;

          if (
            oldAccess.active ===
            true
          ) {
            if (
              oldAccess.accessType ===
                "term" ||
              accessType ===
                "term"
            ) {
              finalAccessType =
                "term";
            } else if (
              oldAccess.accessType ===
                "month" ||
              oldAccess.accessType ===
                "fullCourse"
            ) {
              finalAccessType =
                oldAccess.accessType;
            }
          }

          oldCourseAccess[
            course.id
          ] = {
            ...oldAccess,

            active: true,

            courseId:
              course.id,

            courseTitle:
              course.title,

            grade:
              course.grade,

            accessType:
              finalAccessType,

            lessonId: null,

            lessonIds: [],

            activatedWithCode:
              enteredCode,

            activatedAt:
              oldAccess.activatedAt ||
              now,

            lastActivatedAt:
              now,
          };

          const oldSubscriptions =
            Array.isArray(
              savedStudent.subscribedCourses
            )
              ? [
                  ...savedStudent.subscribedCourses,
                ]
              : [];

          const subscriptionIndex =
            oldSubscriptions.findIndex(
              (
                subscription
              ) => {
                if (
                  typeof subscription ===
                  "string"
                ) {
                  return (
                    subscription ===
                    course.id
                  );
                }

                return (
                  subscription?.id ===
                    course.id ||
                  subscription?.courseId ===
                    course.id
                );
              }
            );

          const subscriptionData = {
            id:
              course.id,

            courseId:
              course.id,

            title:
              course.title,

            grade:
              course.grade,

            image:
              course.image || "",

            description:
              course.description ||
              "",

            progress: 0,

            subscribed: true,

            accessType:
              finalAccessType,

            activatedAt:
              now,
          };

          if (
            subscriptionIndex >=
            0
          ) {
            oldSubscriptions[
              subscriptionIndex
            ] = {
              ...(typeof oldSubscriptions[
                subscriptionIndex
              ] === "object"
                ? oldSubscriptions[
                    subscriptionIndex
                  ]
                : {}),

              ...subscriptionData,
            };
          } else {
            oldSubscriptions.push(
              subscriptionData
            );
          }

          transaction.update(
            codeReference,
            {
              used: true,

              usedBy:
                studentUid,

              usedAt: now,
            }
          );

          transaction.update(
            studentReference,
            {
              courseAccess:
                oldCourseAccess,

              subscribedCourses:
                oldSubscriptions,

              updatedAt: now,
            }
          );
        }
      );

      setActivationCodes(
        (
          previousCodes
        ) => ({
          ...previousCodes,

          [course.id]: "",
        })
      );

      window.alert(
        "✅ تم تفعيل الاشتراك بنجاح."
      );
    } catch (error) {
      console.error(
        "Course activation error:",
        error
      );

      showActivationError(
        error
      );
    } finally {
      setActivatingCourseId(
        ""
      );
    }
  }

  /*
    ============================
    تفعيل كود محاضرة
    ============================
  */

  async function activateComprehensiveExamCode(course) {
    const enteredCode = (comprehensiveExamCode || "").trim().toUpperCase();
    if (!studentUid) {
      window.alert("برجاء تسجيل الدخول أولًا.");
      return;
    }
    if (!enteredCode) {
      window.alert("اكتب كود الحصة أولًا.");
      return;
    }
    setActivatingComprehensiveExam(true);
    try {
      const codeReference = doc(db, "accessCode", enteredCode);
      const studentReference = doc(db, "students", studentUid);
      await runTransaction(db, async (transaction) => {
        const codeSnapshot = await transaction.get(codeReference);
        if (!codeSnapshot.exists()) throw new Error("CODE_NOT_FOUND");
        const codeData = codeSnapshot.data();
        const studentSnapshot = await transaction.get(studentReference);
        if (!studentSnapshot.exists()) throw new Error("STUDENT_NOT_FOUND");
        const savedStudent = studentSnapshot.data();
        const validation = validateBasicCode({ codeData, course, studentUid });
        if (!validation.valid) {
          if (codeData.active === false) throw new Error("CODE_INACTIVE");
          if (codeData.used === true || codeData.isUsed === true) throw new Error("CODE_ALREADY_USED");
          if (codeData.courseId && codeData.courseId !== course.id) throw new Error("WRONG_COURSE");
          throw new Error("INVALID_CODE");
        }
        if (codeData.accessType !== "lesson") throw new Error("NOT_LESSON_CODE");
        const allowed = [];
        if (codeData.lessonId) allowed.push(codeData.lessonId);
        if (Array.isArray(codeData.lessonIds)) allowed.push(...codeData.lessonIds);
        const courseLessonIds = (Array.isArray(course.lessons) ? course.lessons : []).map((lesson) => lesson.id);
        if (allowed.length && !allowed.some((id) => courseLessonIds.includes(id))) throw new Error("WRONG_LESSON");
        const now = Timestamp.now();
        const courseProgress = { ...(savedStudent.courseProgress || {}) };
        const savedProgress = { ...(courseProgress[course.id] || {}) };
        courseProgress[course.id] = {
          ...savedProgress,
          comprehensiveExamCodeUnlocked: true,
          comprehensiveExamCodeActivatedAt: now,
          comprehensiveExamCode: enteredCode,
          updatedAt: now,
        };
        transaction.update(codeReference, { used: true, usedBy: studentUid, usedAt: now });
        transaction.update(studentReference, { courseProgress, updatedAt: now });
      });
      setComprehensiveExamCode("");
      setComprehensiveExamCodeAccess((prev) => ({ ...prev, [course.id]: true }));
      window.alert("✅ تم تفعيل دخول الامتحان الشامل بنجاح.");
    } catch (error) {
      console.error("Comprehensive exam activation error:", error);
      showActivationError(error);
    } finally {
      setActivatingComprehensiveExam(false);
    }
  }

  async function activateLessonCode(
    course,
    lesson
  ) {
    const enteredCode = (
      lessonActivationCodes[
        lesson.id
      ] || ""
    )
      .trim()
      .toUpperCase();

    if (!studentUid) {
      window.alert(
        "برجاء تسجيل الدخول أولًا."
      );
      return;
    }

    if (!enteredCode) {
      window.alert(
        "اكتب كود المحاضرة أولًا."
      );
      return;
    }

    setActivatingLessonId(
      lesson.id
    );

    try {
      const codeReference =
        doc(
          db,
          "accessCode",
          enteredCode
        );

      const studentReference =
        doc(
          db,
          "students",
          studentUid
        );

      await runTransaction(
        db,
        async (
          transaction
        ) => {
          const codeSnapshot =
            await transaction.get(
              codeReference
            );

          if (
            !codeSnapshot.exists()
          ) {
            throw new Error(
              "CODE_NOT_FOUND"
            );
          }

          const codeData =
            codeSnapshot.data();

          const studentSnapshot =
            await transaction.get(
              studentReference
            );

          if (
            !studentSnapshot.exists()
          ) {
            throw new Error(
              "STUDENT_NOT_FOUND"
            );
          }

          const savedStudent =
            studentSnapshot.data();

          const validation =
            validateBasicCode({
              codeData,
              course,
              studentUid,
            });

          if (
            !validation.valid
          ) {
            if (
              codeData.active ===
              false
            ) {
              throw new Error(
                "CODE_INACTIVE"
              );
            }

            if (
              codeData.used ===
                true ||
              codeData.isUsed ===
                true
            ) {
              throw new Error(
                "CODE_ALREADY_USED"
              );
            }

            if (
              codeData.courseId &&
              codeData.courseId !==
                course.id
            ) {
              throw new Error(
                "WRONG_COURSE"
              );
            }

            throw new Error(
              "INVALID_CODE"
            );
          }

          if (
            codeData.accessType !==
            "lesson"
          ) {
            throw new Error(
              "NOT_LESSON_CODE"
            );
          }

          const allowedCodeLessons =
            [];

          if (
            codeData.lessonId
          ) {
            allowedCodeLessons.push(
              codeData.lessonId
            );
          }

          if (
            Array.isArray(
              codeData.lessonIds
            )
          ) {
            allowedCodeLessons.push(
              ...codeData.lessonIds
            );
          }

          const isFlexibleLessonCode =
            allowedCodeLessons.length ===
            0;

          if (
            !isFlexibleLessonCode &&
            !allowedCodeLessons.includes(
              lesson.id
            )
          ) {
            throw new Error(
              "WRONG_LESSON"
            );
          }

          const now =
            Timestamp.now();

          const courseProgress = {
            ...(savedStudent.courseProgress ||
              {}),
          };

          const savedCourseProgress = {
            ...(courseProgress[
              course.id
            ] || {}),
          };

          const savedLessonsProgress = {
            ...(savedCourseProgress.lessons ||
              {}),
          };

          const oldLessonProgress = {
            ...(savedLessonsProgress[
              lesson.id
            ] || {}),
          };

          if (
            oldLessonProgress.manualUnlocked ===
              true ||
            oldLessonProgress.lessonCodeUnlocked ===
              true
          ) {
            throw new Error(
              "LESSON_ALREADY_OPEN"
            );
          }

          savedLessonsProgress[
            lesson.id
          ] = {
            ...oldLessonProgress,

            lessonId:
              lesson.id,

            lessonTitle:
              lesson.title,

            manualUnlocked:
              true,

            lessonCodeUnlocked:
              true,

            activatedWithLessonCode:
              enteredCode,

            lessonCodeActivatedAt:
              now,

            lastActivatedAt:
              now,
          };

          courseProgress[
            course.id
          ] = {
            ...savedCourseProgress,

            courseId:
              course.id,

            courseTitle:
              course.title,

            lessons:
              savedLessonsProgress,

            updatedAt: now,
          };

          const oldCourseAccess = {
            ...(savedStudent.courseAccess ||
              {}),
          };

          const oldAccess =
            oldCourseAccess[
              course.id
            ] || {};

          const hasWholeCourseAccess =
            oldAccess.active ===
              true &&
            (
              oldAccess.accessType ===
                "month" ||
              oldAccess.accessType ===
                "term" ||
              oldAccess.accessType ===
                "fullCourse" ||
              !oldAccess.accessType
            );

          if (
            !hasWholeCourseAccess
          ) {
            let lessonIds =
              Array.isArray(
                oldAccess.lessonIds
              )
                ? [
                    ...oldAccess.lessonIds,
                  ]
                : [];

            if (
              oldAccess.lessonId &&
              !lessonIds.includes(
                oldAccess.lessonId
              )
            ) {
              lessonIds.push(
                oldAccess.lessonId
              );
            }

            if (
              !lessonIds.includes(
                lesson.id
              )
            ) {
              lessonIds.push(
                lesson.id
              );
            }

            oldCourseAccess[
              course.id
            ] = {
              ...oldAccess,

              active: true,

              courseId:
                course.id,

              courseTitle:
                course.title,

              grade:
                course.grade,

              accessType:
                "lesson",

              lessonId:
                lessonIds[0] ||
                lesson.id,

              lessonIds,

              activatedWithCode:
                enteredCode,

              activatedAt:
                oldAccess.activatedAt ||
                now,

              lastActivatedAt:
                now,
            };
          }

          transaction.update(
            codeReference,
            {
              used: true,

              usedBy:
                studentUid,

              usedAt: now,
            }
          );

          transaction.update(
            studentReference,
            {
              courseAccess:
                oldCourseAccess,

              courseProgress,

              updatedAt:
                now,
            }
          );
        }
      );

      setLessonActivationCodes(
        (
          previousCodes
        ) => ({
          ...previousCodes,

          [lesson.id]:
            "",
        })
      );

      window.alert(
        `✅ تم فتح ${
          lesson.title ||
          "المحاضرة"
        } بنجاح.`
      );
    } catch (error) {
      console.error(
        "Lesson activation error:",
        error
      );

      showActivationError(
        error
      );
    } finally {
      setActivatingLessonId(
        ""
      );
    }
  }

  /*
    ============================
    رسائل أخطاء التفعيل
    ============================
  */

  function showActivationError(
    error
  ) {
    const messages = {
      CODE_NOT_FOUND:
        "الكود غير صحيح.",

      CODE_INACTIVE:
        "الكود غير مفعل.",

      CODE_ALREADY_USED:
        "هذا الكود تم استخدامه من قبل.",

      WRONG_GRADE:
        "هذا الكود غير مخصص لسنتك الدراسية.",

      WRONG_COURSE:
        "هذا الكود غير مخصص لهذا الكورس.",

      WRONG_LESSON:
        "هذا الكود غير مخصص لهذه المحاضرة.",

      NOT_LESSON_CODE:
        "هذا كود شهر أو ترم. استخدمه في خانة التفعيل الموجودة خارج الكورس.",

      LESSON_CODE_INSIDE:
        "هذا كود محاضرة. افتح محتوى الكورس واكتب الكود بجانب المحاضرة.",

      LESSON_ALREADY_OPEN:
        "المحاضرة مفتوحة بالفعل ضمن اشتراكك.",

      INVALID_ACCESS_TYPE:
        "نوع كود التفعيل غير صحيح.",

      INVALID_CODE:
        "كود التفعيل غير صحيح.",
    };

    window.alert(
      messages[error.message] ||
        "حدث خطأ أثناء تفعيل الكود."
    );
  }

  /*
    ============================
    صور الكورسات
    ============================
  */

  function getCourseImage(
    course
  ) {
    if (
      course.id ===
      "second-free-intro-course"
    ) {
      return secondTmhede;
    }

    if (
      course.id ===
      "first-month-course"
    ) {
      return firstMonthCourse;
    }

    if (
      course.id ===
      "first-month-2-course"
    ) {
      return firstMonth2Course;
    }

    if (
      course.id ===
      "first-month-3-course"
    ) {
      return firstMonth3Course;
    }

    if (
      course.id ===
      "first-final-revision-course"
    ) {
      return firstFinalRevisionCourse;
    }

    if (
      course.id ===
      "first-term-course"
    ) {
      return firstTermCourse;
    }

    if (
      course.id ===
      "second-month-course"
    ) {
      return secondMonthCourse;
    }

    if (
      course.id ===
      "second-month-2-course"
    ) {
      return secondMonth2Course;
    }

    if (
      course.id ===
      "second-month-3-course"
    ) {
      return secondMonth3Course;
    }

    if (
      course.id ===
      "second-month-4-course"
    ) {
      return secondMonth4Course;
    }

    if (
      course.id ===
      "second-term-2-course"
    ) {
      return secondTerm2Course;
    }

    if (
      course.id ===
      "second-term-course"
    ) {
      return secondTermCourse;
    }

    if (
      course.id ===
      "third-month-course"
    ) {
      return thirdMonthCourse;
    }

    if (
      course.id ===
      "third-month-2-course"
    ) {
      return thirdMonth2Course;
    }

    if (
      course.id ===
      "third-month-3-course"
    ) {
      return thirdMonth3Course;
    }

    if (
      course.id ===
      "third-month-4-course"
    ) {
      return thirdMonth4Course;
    }

    if (
      course.id ===
      "third-term-course"
    ) {
      return thirdTermCourse;
    }

    if (
      course.id ===
      "second-course-2"
    ) {
      return secondCourse2;
    }

    if (
      course.id ===
      "third-course-2"
    ) {
      return thirdCourse2;
    }

    if (
      course.id ===
      "free-second-course"
    ) {
      return secondFreeCourse;
    }

    if (
      course.id ===
      "free-third-course"
    ) {
      return thirdFreeCourse;
    }

    if (
      course.image &&
      course.image !==
        "default" &&
      course.image.startsWith(
        "http"
      )
    ) {
      return course.image;
    }

    return secondFreeCourse;
  }

  /*
    ============================
    فتح / إغلاق محتوى الكورس
    ============================
  */

  function openCourseContent(
    course
  ) {
    setSelectedCourse(
      course
    );

    setSelectedExam(
      null
    );

    setSelectedHomework(
      null
    );

    setSelectedHomeworkLesson(
      null
    );

    window.scrollTo(
      0,
      0
    );
  }

  function closeCourseContent() {
    setSelectedCourse(
      null
    );

    setSelectedExam(
      null
    );

    setSelectedHomework(
      null
    );

    setSelectedHomeworkLesson(
      null
    );

    setActiveLesson(
      null
    );

    setYoutubePlayer(
      null
    );

    setVideoIsPlaying(
      false
    );

    setWatchPercent(
      0
    );

    window.scrollTo(
      0,
      0
    );
  }

  /*
    ============================
    استخراج ID فيديو YouTube
    ============================
  */

  function extractYouTubeVideoId(
    url
  ) {
    if (!url) {
      return "";
    }

    if (
      !url.includes("/") &&
      !url.includes(".")
    ) {
      return url;
    }

    try {
      const parsedUrl =
        new URL(url);
        new URL(url);

      if (
        parsedUrl.hostname.includes(
          "youtu.be"
        )
      ) {
        return parsedUrl.pathname
          .replace(
            "/",
            ""
          )
          .split("?")[0];
      }

      if (
        parsedUrl.hostname.includes(
          "youtube.com"
        )
      ) {
        if (
          parsedUrl.pathname.includes(
            "/embed/"
          )
        ) {
          return parsedUrl.pathname
            .split(
              "/embed/"
            )[1]
            .split("/")[0];
        }

        if (
          parsedUrl.pathname.includes(
            "/shorts/"
          )
        ) {
          return parsedUrl.pathname
            .split(
              "/shorts/"
            )[1]
            .split("/")[0];
        }

        return (
          parsedUrl.searchParams.get(
            "v"
          ) || ""
        );
      }
    } catch {
      return "";
    }

    return "";
  }

  /*
    ============================
    فتح فيديو المحاضرة
    ============================
  */

  function openLesson(
    course,
    lesson
  ) {
    if (
      !course ||
      !lesson
    ) {
      return;
    }

    if (
      !hasLessonAccess(
        course,
        lesson
      )
    ) {
      window.alert(
        "المحاضرة مقفولة. اكتب كود المحاضرة أولًا."
      );
      return;
    }

    // المحاضرة السابعة تحتاج تسليم الشامل فقط بالإضافة إلى صلاحية الاشتراك المعتادة.
    if (
      studentData?.studentType !== "center" &&
      THIRD_SECONDARY_COURSE_IDS.has(course.id) &&
      (lesson.id === "lesson-7" || lesson.courseLectureKey === "third-lecture-7") &&
      !(
        isExamCompleted("comprehensive-exam") ||
        isExamCompleted("thirdMonthComprehensiveExam") ||
        isExamCompleted("third-month-comprehensive")
      )
    ) {
      window.alert("لازم تمتحن الامتحان الشامل وتسلّمه الأول علشان تفتح المحاضرة السابعة.");
      return;
    }

    /* قفل خاص للمحاضرة السادسة في كورس الشهر الثاني لأولى ثانوي */
    if (
      course.id === "first-month-2-course" &&
      lesson.id === "lesson-6" &&
      !isExamCompleted(FIRST_LECTURE_6_EXAM_ID)
    ) {
      window.alert("سلّم امتحان ما قبل المحاضرة السادسة أولًا لفتح فيديو المحاضرة.");
      return;
    }

    /*
      =====================================
      منع فتح فيديو المحاضرة
      قبل تسليم الامتحان السابق
      =====================================
    */

    const isSecondSecondaryFifthOrSixthLesson =
      SECOND_SECONDARY_COURSE_IDS.has(course.id) &&
      (["lesson-5", "lesson-6"].includes(String(lesson.id || "")) ||
        ["second-secondary-lecture-5", "second-secondary-lecture-6"].includes(String(lesson.courseLectureKey || "")));

    const isSecondSecondaryCenterLectureWithoutExam =
      studentData?.studentType === "center" &&
      isSecondSecondaryFifthOrSixthLesson &&
      !(lesson.id === "lesson-5" || lesson.courseLectureKey === "second-secondary-lecture-5");

    const comprehensiveExamCompleted =
      isExamCompleted("secondMonthComprehensiveExam") ||
      isExamCompleted("second-month-comprehensive") ||
      isExamCompleted("comprehensive-exam");

    const isSecondSecondaryFifthLesson =
      lesson.id === "lesson-5" ||
      lesson.courseLectureKey === "second-secondary-lecture-5";

    const requiredExamCompleted = isSecondSecondaryFifthOrSixthLesson
      ? (
          (studentData?.studentType === "center" || comprehensiveExamCompleted) &&
          (!isSecondSecondaryFifthLesson || isExamCompleted(SECOND_LECTURE_4_EXAM_ID))
        )
      : isExamCompleted(lesson.requiredExamId);

    if (
      lesson.requiresPreviousExam ===
        true &&
      hasValue(
        lesson.requiredExamId
      ) &&
      !requiredExamCompleted &&
      !isSecondSecondaryCenterLectureWithoutExam
    ) {
      /*
        أولى ثانوي - المحاضرة الثانية
      */

      if (
        isSecondSecondaryFifthOrSixthLesson &&
        (lesson.id === "lesson-5" || lesson.courseLectureKey === "second-secondary-lecture-5") &&
        !isExamCompleted(SECOND_LECTURE_4_EXAM_ID)
      ) {
        window.alert("سلّم امتحان ما قبل المحاضرة الخامسة أولًا لفتح فيديو المحاضرة.");
      }
      else if (
        isSecondSecondaryFifthOrSixthLesson &&
        !comprehensiveExamCompleted
      ) {
        window.alert("سلّم امتحان الشامل أولًا لفتح المحاضرة.");
      }
      else if (
        FIRST_SECONDARY_COURSE_IDS.has(
          course.id
        ) &&
        lesson.id ===
          "lesson-2"
      ) {
        window.alert(
          "سلّم امتحان المحاضرة الأولى أولًا لفتح فيديو المحاضرة الثانية."
        );
      }

      /*
        أولى ثانوي - المحاضرة الرابعة
      */
      else if (
        FIRST_SECONDARY_COURSE_IDS.has(course.id) &&
        lesson.id === "lesson-4"
      ) {
        window.alert("سلّمي امتحان المحاضرة الرابعة أولًا لفتح الفيديو.");
      }

      /*
        تانية ثانوي - المحاضرة الثانية
      */

      else if (
        SECOND_SECONDARY_COURSE_IDS.has(
          course.id
        ) &&
        lesson.id ===
          "lesson-2"
      ) {
        window.alert(
          "سلّم امتحان المحاضرة الأولى أولًا لفتح فيديو المحاضرة الثانية."
        );
      }

      /*
        تالتة ثانوي - المحاضرة الثانية
      */

      else if (
        THIRD_SECONDARY_COURSE_IDS.has(
          course.id
        ) &&
        lesson.id ===
          "lesson-2"
      ) {
        window.alert(
          "سلّم امتحان المحاضرة الأولى أولًا لفتح فيديو المحاضرة الثانية."
        );
      }

      /*
        تالتة ثانوي - المحاضرة الثالثة
      */

      else if (
        THIRD_SECONDARY_COURSE_IDS.has(
          course.id
        ) &&
        lesson.id ===
          "lesson-3"
      ) {
        window.alert(
          "سلّم امتحان المحاضرة الثانية أولًا لفتح فيديو المحاضرة الثالثة."
        );
      }

      /*
        تالتة ثانوي - المحاضرة الرابعة
      */

      else if (
        THIRD_SECONDARY_COURSE_IDS.has(
          course.id
        ) &&
        lesson.id ===
          "lesson-4"
      ) {
        window.alert(
          "سلّم امتحان المحاضرة الثالثة أولًا لفتح فيديو المحاضرة الرابعة."
        );
      }

      /*
        أولى ثانوي - المحاضرة السابعة
      */
      else if (
        FIRST_SECONDARY_COURSE_IDS.has(course.id) &&
        lesson.id === "lesson-7"
      ) {
        window.alert("سلّم امتحان المحاضرة السابعة أولًا لفتح فيديو المحاضرة.");
      }

      /*
        أولى ثانوي - المحاضرة الثامنة
      */
      else if (
        FIRST_SECONDARY_COURSE_IDS.has(course.id) &&
        lesson.id === "lesson-8"
      ) {
        window.alert("سلّم امتحان المحاضرة الثامنة أولًا لفتح فيديو المحاضرة.");
      }

      /*
        تالتة ثانوي - المحاضرة الثامنة
      */
      else if (
        THIRD_SECONDARY_COURSE_IDS.has(course.id) &&
        lesson.id === "lesson-8"
      ) {
        window.alert("سلّم امتحان المحاضرة الثامنة أولًا لفتح فيديو المحاضرة.");
      }

      /*
        تالتة ثانوي - المحاضرة التاسعة
      */
      else if (
        THIRD_SECONDARY_COURSE_IDS.has(course.id) &&
        lesson.id === "lesson-9"
      ) {
        window.alert("سلّم امتحان المحاضرة التاسعة أولًا لفتح فيديو المحاضرة.");
      }

      /*
        تالتة ثانوي - المحاضرة الحادية عشر
      */
      else if (
        ["third-month-3-course", "third-term-course"].includes(course.id) &&
        lesson.id === "lesson-11"
      ) {
        window.alert("سلّم امتحان المحاضرة الحادية عشر أولًا لفتح فيديو المحاضرة.");
      }

      /*
        تالتة ثانوي - المحاضرة الثانية عشرة
      */
      else if (
        ["third-month-3-course", "third-term-course"].includes(course.id) &&
        lesson.id === "lesson-12"
      ) {
        window.alert("سلّم امتحان المحاضرة الثانية عشرة أولًا لفتح فيديو المحاضرة.");
      }

      /*
        تالتة ثانوي - المحاضرة الثالثة عشرة
      */
      else if (
        ["third-month-3-course", "third-month-4-course", "third-term-course"].includes(course.id) &&
        lesson.id === "lesson-13"
      ) {
        window.alert("سلّم امتحان المحاضرة الثالثة عشرة أولًا لفتح فيديو المحاضرة.");
      }

      /*
        تالتة ثانوي - المحاضرة الرابعة عشرة
      */
      else if (
        ["third-month-4-course", "third-term-course"].includes(course.id) &&
        lesson.id === "lesson-14"
      ) {
        window.alert("سلّم امتحان المحاضرة الرابعة عشرة أولًا لفتح فيديو المحاضرة.");
      }

      /*
        تانية ثانوي - المحاضرتان التاسعة والعاشرة
      */
      else if (
        ["second-month-3-course", "second-term-course"].includes(course.id) &&
        lesson.id === "lesson-9"
      ) {
        window.alert("سلّم امتحان المحاضرة التاسعة أولًا لفتح فيديو المحاضرة.");
      } else if (
        ["second-month-3-course", "second-term-course"].includes(course.id) &&
        lesson.id === "lesson-10"
      ) {
        window.alert("سلّم امتحان المحاضرة العاشرة أولًا لفتح فيديو المحاضرة.");
      } else if (
        ["second-month-3-course", "second-term-course"].includes(course.id) &&
        lesson.id === "lesson-11"
      ) {
        window.alert("سلّم امتحان المحاضرة الحادية عشر أولًا لفتح فيديو المحاضرة.");
      } else if (
        ["second-month-3-course", "second-term-course"].includes(course.id) &&
        lesson.id === "lesson-12"
      ) {
        window.alert("سلّم امتحان المحاضرة الثانية عشرة أولًا لفتح فيديو المحاضرة.");
      } else if (
        ["second-month-4-course", "second-term-course"].includes(course.id) &&
        lesson.id === "lesson-13"
      ) {
        window.alert("سلّم امتحان المحاضرة الثالثة عشرة أولًا لفتح فيديو المحاضرة.");
      } else {
        window.alert(
          "سلّم الامتحان السابق أولًا لفتح فيديو المحاضرة."
        );
      }

      return;
    }

    const lessonVideo =
      lesson.youtubeUrl ||
      lesson.videoUrl ||
      "";

    if (
      !hasValue(
        lessonVideo
      )
    ) {
      return;
    }

    setActiveLesson({
      course,

      lesson: {
        ...lesson,

        youtubeUrl:
          lessonVideo,
      },

      mode:
        "lesson",
    });

    setYoutubePlayer(
      null
    );

    setVideoIsPlaying(
      false
    );

    setWatchPercent(
      isLessonWatched(
        course.id,
        lesson.id
      )
        ? REQUIRED_WATCH_PERCENT
        : 0
    );
  }

  /*
    ============================
    فتح فيديو حل الواجب
    ============================
  */

  function openHomeworkSolution(
    course,
    lesson,
    solutionUrl
  ) {
    if (
      !course ||
      !lesson
    ) {
      return;
    }

    if (
      !hasLessonAccess(
        course,
        lesson
      )
    ) {
      window.alert(
        "المحاضرة مقفولة."
      );

      return;
    }

    if (
      !isHomeworkSubmitted(
        course,
        lesson
      )
    ) {
      window.alert(
        "لازم تسلّم الواجب أولًا قبل مشاهدة فيديو الحل."
      );

      return;
    }

    if (
      !hasValue(
        solutionUrl
      )
    ) {
      return;
    }

    setActiveLesson({
      course,

      lesson: {
        ...lesson,

        title:
          lesson.homeworkSolutionTitle ||
          "فيديو حل الواجب",

        youtubeUrl:
          solutionUrl,
      },

      mode:
        "solution",
    });

    setYoutubePlayer(
      null
    );

    setVideoIsPlaying(
      false
    );

    setWatchPercent(
      0
    );
  }

  function closeLesson() {
    setActiveLesson(
      null
    );

    setYoutubePlayer(
      null
    );

    setVideoIsPlaying(
      false
    );

    setWatchPercent(
      0
    );
  }

  /*
    ============================
    حفظ مشاهدة 30%
    ============================
  */

  async function saveWatchCompletion(
    course,
    lesson,
    currentSeconds,
    durationSeconds
  ) {
    const lessonKey =
      `${course.id}-${lesson.id}`;

    if (
      !studentUid ||
      savingWatchRef.current.has(
        lessonKey
      ) ||
      isLessonWatched(
        course.id,
        lesson.id
      )
    ) {
      return;
    }
    savingWatchRef.current.add(
      lessonKey
    );

    setIsSavingWatch(
      true
    );

    try {
      const studentReference =
        doc(
          db,
          "students",
          studentUid
        );

      await runTransaction(
        db,
        async (
          transaction
        ) => {
          const studentSnapshot =
            await transaction.get(
              studentReference
            );

          if (
            !studentSnapshot.exists()
          ) {
            throw new Error(
              "Student not found."
            );
          }

          const savedStudent =
            studentSnapshot.data();

          const now =
            Timestamp.now();

          const courseProgress = {
            ...(savedStudent.courseProgress ||
              {}),
          };

          const savedCourseProgress = {
            ...(courseProgress[
              course.id
            ] || {}),
          };

          const savedLessons = {
            ...(savedCourseProgress.lessons ||
              {}),
          };

          const oldLessonProgress = {
            ...(savedLessons[
              lesson.id
            ] || {}),
          };

          const wasAlreadyWatched =
            oldLessonProgress.videoWatched ===
            true;

          savedLessons[
            lesson.id
          ] = {
            ...oldLessonProgress,

            lessonId:
              lesson.id,

            lessonTitle:
              lesson.title,

            videoWatched:
              true,

            watchedPercent:
              REQUIRED_WATCH_PERCENT,

            watchedSeconds:
              Math.floor(
                currentSeconds
              ),

            videoDurationSeconds:
              Math.floor(
                durationSeconds
              ),

            homeworkUnlocked:
              true,

            examUnlocked:
              true,

            homeworkSolutionUnlocked:
              oldLessonProgress.homeworkSolutionUnlocked ===
              true,

            firstWatchedAt:
              oldLessonProgress.firstWatchedAt ||
              now,

            lastWatchedAt:
              now,
          };

          courseProgress[
            course.id
          ] = {
            ...savedCourseProgress,

            courseId:
              course.id,

            courseTitle:
              course.title,

            lessons:
              savedLessons,

            updatedAt: now,
          };

          const watchHistory =
            Array.isArray(
              savedStudent.watchHistory
            )
              ? [
                  ...savedStudent.watchHistory,
                ]
              : [];

          const historyIndex =
            watchHistory.findIndex(
              (
                historyItem
              ) =>
                historyItem?.courseId ===
                  course.id &&
                historyItem?.lessonId ===
                  lesson.id
            );

          const historyItem = {
            id:
              `${course.id}-${lesson.id}`,

            courseId:
              course.id,

            courseName:
              course.title,

            lessonId:
              lesson.id,

            lessonName:
              lesson.title,

            watchedPercent:
              REQUIRED_WATCH_PERCENT,

            watchedSeconds:
              Math.floor(
                currentSeconds
              ),

            videoDurationSeconds:
              Math.floor(
                durationSeconds
              ),

            videoWatched:
              true,

            lastWatch:
              now,
          };

          if (
            historyIndex >=
            0
          ) {
            watchHistory[
              historyIndex
            ] = {
              ...watchHistory[
                historyIndex
              ],

              ...historyItem,
            };
          } else {
            watchHistory.push({
              ...historyItem,

              firstWatch:
                now,

              watchCount:
                1,
            });
          }

          transaction.update(
            studentReference,
            {
              courseProgress,

              watchHistory,

              watchedVideos:
                wasAlreadyWatched
                  ? Number(
                      savedStudent.watchedVideos ||
                        0
                    )
                  : Number(
                      savedStudent.watchedVideos ||
                        0
                    ) +
                    1,

              updatedAt:
                now,
            }
          );
        }
      );

      setWatchPercent(
        REQUIRED_WATCH_PERCENT
      );
    } catch (error) {
      console.error(
        "Error saving video watch:",
        error
      );

      savingWatchRef.current.delete(
        lessonKey
      );

      window.alert(
        "حدث خطأ أثناء تسجيل المشاهدة."
      );
    } finally {
      setIsSavingWatch(
        false
      );
    }
  }

  /*
    ============================
    متابعة الفيديو
    ============================
  */

  useEffect(() => {
    if (
      !youtubePlayer ||
      !activeLesson ||
      !videoIsPlaying ||
      activeLesson.mode !==
        "lesson"
    ) {
      return undefined;
    }

    const intervalId =
      window.setInterval(
        async () => {
          try {
            const currentSeconds =
              await youtubePlayer.getCurrentTime();

            const durationSeconds =
              await youtubePlayer.getDuration();

            if (
              !durationSeconds ||
              !Number.isFinite(
                durationSeconds
              )
            ) {
              return;
            }

            const calculatedPercent =
              (
                currentSeconds /
                durationSeconds
              ) *
              100;

            setWatchPercent(
              Math.min(
                Math.round(
                  calculatedPercent
                ),
                100
              )
            );

            if (
              calculatedPercent >=
              REQUIRED_WATCH_PERCENT
            ) {
              await saveWatchCompletion(
                activeLesson.course,
                activeLesson.lesson,
                currentSeconds,
                durationSeconds
              );
            }
          } catch (error) {
            console.error(
              "YouTube progress error:",
              error
            );
          }
        },
        1000
      );

    return () =>
      window.clearInterval(
        intervalId
      );
  }, [
    youtubePlayer,
    activeLesson,
    videoIsPlaying,
  ]);

  /*
    ============================
    تسجيل مدة المشاهدة الفعلية
    (محاضرات + فيديو الواجب + حل الواجب)
    ============================
  */

  const watchTrackKind =
    activeLesson?.mode === "lesson"
      ? "lecture"
      : activeLesson?.mode === "homework-video"
        ? "homework"
        : activeLesson?.mode === "solution"
          ? "solution"
          : "";

  useVideoWatchTracking({
    player: youtubePlayer,
    isPlaying: videoIsPlaying,
    studentUid,
    track: watchTrackKind
      ? {
          key: `${activeLesson.course?.id}__${activeLesson.lesson?.id}__${watchTrackKind}`,
          title: activeLesson.lesson?.title || "",
          courseId: activeLesson.course?.id || "",
          courseName: activeLesson.course?.title || "",
          lessonId: activeLesson.lesson?.id || "",
          kind: watchTrackKind,
        }
      : null,
  });

  /*
    ============================
    PDF
    ============================
  */

  function openPdf(
    lesson
  ) {
    if (
      !lesson ||
      !hasValue(
        lesson.pdfUrl
      )
    ) {
      return;
    }

    window.open(
      lesson.pdfUrl,
      "_blank",
      "noopener,noreferrer"
    );
  }

  /*
    ============================
    فتح الواجب
    ============================
  */

  function openHomework(
    lesson
  ) {
    if (
      !selectedCourse ||
      !lesson
    ) {
      return;
    }

    if (
      !hasLessonAccess(
        selectedCourse,
        lesson
      )
    ) {
      window.alert(
        "المحاضرة مقفولة."
      );

      return;
    }

    if (
      !isLessonWatched(
        selectedCourse.id,
        lesson.id
      )
    ) {
      window.alert(
        "شاهد 30% من فيديو الشرح أولًا."
      );

      return;
    }

    /*
      ============================
      فيديو واجب فقط
      تانية ثانوي
      ============================
    */

    if (
      lesson.homeworkVideoOnly ===
      true
    ) {
      const homeworkVideo =
        lesson.homeworkVideoUrl ||
        "";

      if (
        !hasValue(
          homeworkVideo
        )
      ) {
        window.alert(
          "لم يتم إضافة فيديو الواجب."
        );

        return;
      }

      setActiveLesson({
        course:
          selectedCourse,

        lesson: {
          ...lesson,

          title:
            lesson.homeworkTitle ||
            "فيديو الواجب",

          youtubeUrl:
            homeworkVideo,
        },

        mode:
          "homework-video",
      });

      setYoutubePlayer(
        null
      );

      setVideoIsPlaying(
        false
      );

      setWatchPercent(
        0
      );

      return;
    }

    /*
      ============================
      الواجب المكتوب العادي
      ============================
    */

    const homeworkKey =
      lesson.homeworkKey;

    if (
      !hasValue(
        homeworkKey
      )
    ) {
      window.alert(
        "لم يتم ربط واجب بهذه المحاضرة."
      );

      return;
    }

    const selectedData =
      courseHomeworkData[
        homeworkKey
      ] ||
      homeworkData[
        homeworkKey
      ];

    if (
      !selectedData
    ) {
      window.alert(
        "تعذر تحميل بيانات الواجب."
      );

      console.error(
        "Homework key not found:",
        homeworkKey
      );

      return;
    }

    const savedHomeworkResults =
      Array.isArray(
        studentData?.homeworkResults
      )
        ? studentData.homeworkResults
        : [];

    const savedResult =
      savedHomeworkResults.find(
        (
          result
        ) =>
          result?.courseId ===
            selectedCourse.id &&
          result?.lessonId ===
            lesson.id &&
          result?.homeworkId ===
            selectedData.id &&
          (
            result?.completed ===
              true ||
            result?.submitted ===
              true ||
            result?.homeworkSubmitted ===
              true
          )
      );

    setSelectedHomework(
      selectedData
    );

    setSelectedHomeworkLesson(
      lesson
    );

    setCurrentHomeworkQuestionIndex(
      0
    );

    if (savedResult) {
      setHomeworkAnswers(
        savedResult.answers &&
          typeof savedResult.answers ===
            "object"
          ? savedResult.answers
          : {}
      );

      setHomeworkResult({
        score:
          Number(
            savedResult.score
          ) || 0,

        total:
          Number(
            savedResult.total
          ) || 0,

        percentage:
          Number(
            savedResult.percentage
          ) || 0,

        reviewedAnswers:
          Array.isArray(
            savedResult.reviewedAnswers
          )
            ? savedResult.reviewedAnswers
            : [],
      });
    } else {
      setHomeworkAnswers(
        {}
      );

      setHomeworkResult(
        null
      );
    }

    setActiveLesson(
      null
    );

    window.scrollTo(
      0,
      0
    );
  }

  /*
    ============================
    إجابة سؤال اختياري
    ============================
  */

  function handleHomeworkAnswer(
    questionId,
    optionIndex
  ) {
    if (
      homeworkResult
    ) {
      return;
    }

    setHomeworkAnswers(
      (
        previousAnswers
      ) => ({
        ...previousAnswers,

        [questionId]:
          optionIndex,
      })
    );
  }

  /*
    ============================
    إجابة سؤال مقالي
    ============================
  */

  function handleHomeworkEssayAnswer(
    questionId,
    value
  ) {
    if (
      homeworkResult
    ) {
      return;
    }

    setHomeworkAnswers(
      (
        previousAnswers
      ) => ({
        ...previousAnswers,

        [questionId]:
          value,
      })
    );
  }

  /*
    ============================
    تسليم الواجب داخل الكورس
    ============================
  */

  async function submitHomework() {
    if (
      !selectedHomework ||
      !selectedHomeworkLesson ||
      !selectedCourse
    ) {
      return;
    }

    if (!studentUid) {
      window.alert(
        "برجاء تسجيل الدخول أولًا."
      );

      return;
    }

    const activeQuestions =
      Array.isArray(
        selectedHomework.questions
      )
        ? selectedHomework.questions.filter(
            (
              question
            ) =>
              question.cancelled !==
              true
          )
        : [];

    if (
      activeQuestions.length ===
      0
    ) {
      window.alert(
        "لا توجد أسئلة في الواجب."
      );

      return;
    }

    const unanswered =
      activeQuestions.filter(
        (
          question
        ) =>
          !isHomeworkQuestionAnswered(
            question,
            homeworkAnswers[
              question.id
            ]
          )
      );

    if (
      unanswered.length >
      0
    ) {
      window.alert(
        `لسه عندك ${unanswered.length} سؤال بدون إجابة.`
      );

      return;
    }

    setIsSubmittingHomework(
      true
    );

    try {
      const essayGrades =
        {};

      for (
        const question of
          activeQuestions
      ) {
        if (
          !isEssayQuestion(
            question
          )
        ) {
          continue;
        }

        const savedAnswer =
          homeworkAnswers[
            question.id
          ];

        const studentAnswer =
          typeof savedAnswer ===
          "string"
            ? savedAnswer.trim()
            : "";

        essayGrades[
          question.id
        ] =
          await gradeEssayWithAI(
            studentAnswer,
            question
          );
      }

      let correctAnswers =
        0;

      const reviewedAnswers =
        activeQuestions.map(
          (
            question,
            index
          ) => {
            const savedAnswer =
              homeworkAnswers[
                question.id
              ];

            if (
              isEssayQuestion(
                question
              )
            ) {
              const studentAnswer =
                typeof savedAnswer ===
                "string"
                  ? savedAnswer.trim()
                  : "";

              const isCorrect =
                essayGrades[
                  question.id
                ] === true;

              if (isCorrect) {
                correctAnswers +=
                  1;
              }

              return {
                questionId:
                  question.id,

                questionNumber:
                  index + 1,

                type:
                  "essay",

                question:
                  question.question,

                studentAnswer,

                selectedOption:
                  null,

                correctOption:
                  null,

                isCorrect,
              };
            }

            const selectedOption =
              savedAnswer;

            const isCorrect =
              selectedOption ===
              question.correctAnswer;

            if (isCorrect) {
              correctAnswers +=
                1;
            }

            return {
              questionId:
                question.id,

              questionNumber:
                index + 1,

              type:
                "choice",

              question:
                question.question,

              selectedOption,

              correctOption:
                question.correctAnswer,

              options:
                Array.isArray(
                  question.options
                )
                  ? question.options
                  : [],

              isCorrect,
            };
          }
        );

      const totalQuestions =
        activeQuestions.length;

      const percentage =
        totalQuestions > 0
          ? Math.round(
              (
                correctAnswers /
                totalQuestions
              ) *
                100
            )
          : 0;

      const studentReference =
        doc(
          db,
          "students",
          studentUid
        );

      await runTransaction(
        db,
        async (
          transaction
        ) => {
          const studentSnapshot =
            await transaction.get(
              studentReference
            );

          if (
            !studentSnapshot.exists()
          ) {
            throw new Error(
              "STUDENT_NOT_FOUND"
            );
          }

          const savedStudent =
            studentSnapshot.data();

          const now =
            Timestamp.now();

          const courseProgress = {
            ...(savedStudent.courseProgress ||
              {}),
          };

          const oldCourseProgress = {
            ...(courseProgress[
              selectedCourse.id
            ] || {}),
          };

          const lessonsProgress = {
            ...(oldCourseProgress.lessons ||
              {}),
          };

          const oldLessonProgress = {
            ...(lessonsProgress[
              selectedHomeworkLesson.id
            ] || {}),
          };

          const wasAlreadySubmitted =
            oldLessonProgress.homeworkSubmitted ===
            true;

          lessonsProgress[
            selectedHomeworkLesson.id
          ] = {
            ...oldLessonProgress,

            lessonId:
              selectedHomeworkLesson.id,

            lessonTitle:
              selectedHomeworkLesson.title,

            homeworkUnlocked:
              true,

            homeworkSubmitted:
              true,

            homeworkCompleted:
              true,

            homeworkDone:
              true,

            homeworkSolutionUnlocked:
              true,

            homeworkId:
              selectedHomework.id,

            homeworkTitle:
              selectedHomework.title,

            homeworkScore:
              correctAnswers,

            homeworkTotal:
              totalQuestions,

            homeworkPercentage:
              percentage,

            homeworkSubmittedAt:
              now,
          };

          courseProgress[
            selectedCourse.id
          ] = {
            ...oldCourseProgress,

            courseId:
              selectedCourse.id,

            courseTitle:
              selectedCourse.title,

            lessons:
              lessonsProgress,

            updatedAt:
              now,
          };

          const homeworkResults =
            Array.isArray(
              savedStudent.homeworkResults
            )
              ? [
                  ...savedStudent.homeworkResults,
                ]
              : [];

          const resultIndex =
            homeworkResults.findIndex(
              (
                result
              ) =>
                result?.courseId ===
                  selectedCourse.id &&
                result?.lessonId ===
                  selectedHomeworkLesson.id &&
                result?.homeworkId ===
                  selectedHomework.id
            );

          const resultData = {
            id:
              `${selectedCourse.id}-${selectedHomeworkLesson.id}-${selectedHomework.id}`,

            homeworkId:
              selectedHomework.id,

            homeworkTitle:
              selectedHomework.title,

            courseId:
              selectedCourse.id,

            courseTitle:
              selectedCourse.title,

            lessonId:
              selectedHomeworkLesson.id,

            lessonTitle:
              selectedHomeworkLesson.title,

            grade:
              selectedCourse.grade,

            score:
              correctAnswers,

            total:
              totalQuestions,

            percentage,

            answers:
              homeworkAnswers,

            reviewedAnswers,

            submitted:
              true,

            completed:
              true,

            homeworkSubmitted:
              true,

            submittedAt:
              now,
          };

          if (
            resultIndex >=
            0
          ) {
            homeworkResults[
              resultIndex
            ] = {
              ...homeworkResults[
                resultIndex
              ],

              ...resultData,
            };
          } else {
            homeworkResults.push(
              resultData
            );
          }

          transaction.update(
            studentReference,
            {
              courseProgress,

              homeworkResults,

              completedHomeworks:
                wasAlreadySubmitted
                  ? Number(
                      savedStudent.completedHomeworks ||
                        0
                    )
                  : Number(
                      savedStudent.completedHomeworks ||
                        0
                    ) +
                    1,

              updatedAt:
                now,
            }
          );
        }
      );

      setHomeworkResult({
        score:
          correctAnswers,

        total:
          totalQuestions,

        percentage,

        reviewedAnswers,
      });

      window.scrollTo(
        0,
        0
      );
    } catch (error) {
      console.error(
        "Homework submit error:",
        error
      );

      if (
        error?.message ===
        "AI_GRADING_FAILED"
      ) {
        window.alert(
          "تعذر تصحيح الإجابة المقالية حاليًا. إجاباتك ما زالت موجودة، حاول تسليم الواجب مرة أخرى."
        );
      } else if (
        error?.message ===
        "ESSAY_REFERENCE_MISSING"
      ) {
        window.alert(
          "يوجد سؤال مقالي بدون إجابة نموذجية للتصحيح. برجاء التواصل مع إدارة المنصة."
        );
      } else {
        window.alert(
          "حدث خطأ أثناء تسليم الواجب."
        );
      }
    } finally {
      setIsSubmittingHomework(
        false
      );
    }
  }

  function closeHomework() {
    setSelectedHomework(
      null
    );

    setSelectedHomeworkLesson(
      null
    );

    setHomeworkAnswers(
      {}
    );

    setHomeworkResult(
      null
    );

    setCurrentHomeworkQuestionIndex(
      0
    );

    window.scrollTo(
      0,
      0
    );
  }

  /*
    ============================
    الامتحان
    ============================
  */

  function openExam(
    course,
    lesson,
    examKey
  ) {
    if (
      !course ||
      !lesson ||
      !examKey
    ) {
      return;
    }

    let finalExamKey =
      examKey;

    if (
      course.id ===
      "second-course-2"
    ) {
      if (
        examKey ===
        "exam1"
      ) {
        finalExamKey =
          "secondCourse2Exam1";
      }

      if (
        examKey ===
        "exam2"
      ) {
        finalExamKey =
          "secondCourse2Exam2";
      }
    }

    const isComprehensiveSecondMonthExam =
      finalExamKey === "secondMonthComprehensiveExam" &&
      ["second-month-2-course", "second-term-course"].includes(course.id);

    const isComprehensiveThirdExam =
      finalExamKey === "thirdMonthComprehensiveExam" &&
      ["third-month-2-course", "third-term-course"].includes(course.id);

    const isComprehensiveFirstExam =
      finalExamKey === "firstMonthComprehensiveExam" &&
      ["first-month-2-course", "first-term-course"].includes(course.id);

    const isSecondLectureOneExam =
      SECOND_SECONDARY_COURSE_IDS.has(
        course.id
      ) &&
      (
        finalExamKey ===
          SECOND_LECTURE_1_EXAM_KEY ||
        examKey ===
          SECOND_LECTURE_1_EXAM_KEY
      );

    const isSecondLectureTwoExam =
      SECOND_SECONDARY_COURSE_IDS.has(
        course.id
      ) &&
      (
        finalExamKey ===
          SECOND_LECTURE_2_EXAM_KEY ||
        examKey ===
          SECOND_LECTURE_2_EXAM_KEY
      );

    const isThirdLectureOneExam =
      THIRD_SECONDARY_COURSE_IDS.has(
        course.id
      ) &&
      (
        finalExamKey ===
          THIRD_LECTURE_1_EXAM_KEY ||
        examKey ===
          THIRD_LECTURE_1_EXAM_KEY
      );

    const isThirdLectureTwoExam =
      THIRD_SECONDARY_COURSE_IDS.has(
        course.id
      ) &&
      (
        finalExamKey ===
          THIRD_LECTURE_2_EXAM_KEY ||
        examKey ===
          THIRD_LECTURE_2_EXAM_KEY
      );

    const isThirdLectureThreeExam =
      THIRD_SECONDARY_COURSE_IDS.has(
        course.id
      ) &&
      (
        finalExamKey ===
          THIRD_LECTURE_3_EXAM_KEY ||
        examKey ===
          THIRD_LECTURE_3_EXAM_KEY
      );

    const isThirdLectureFourExam =
      THIRD_SECONDARY_COURSE_IDS.has(
        course.id
      ) &&
      (
        finalExamKey ===
          THIRD_LECTURE_4_EXAM_KEY ||
        examKey ===
          THIRD_LECTURE_4_EXAM_KEY
      );

    const isFirstLectureTwoExam =
      FIRST_SECONDARY_COURSE_IDS.has(
        course.id
      ) &&
      (
        finalExamKey === FIRST_LECTURE_2_EXAM_KEY ||
        examKey === FIRST_LECTURE_2_EXAM_KEY
      );

    const isSecondLectureThreeExam =
      SECOND_SECONDARY_COURSE_IDS.has(
        course.id
      ) &&
      (
        finalExamKey === SECOND_LECTURE_3_EXAM_KEY ||
        examKey === SECOND_LECTURE_3_EXAM_KEY
      );

    const isSecondLectureFourExam =
      ["second-month-2-course", "second-term-course"].includes(course.id) &&
      (finalExamKey === SECOND_LECTURE_4_EXAM_KEY || examKey === SECOND_LECTURE_4_EXAM_KEY);

    const isSecondLectureSevenExam =
      ["second-month-2-course", "second-term-course"].includes(course.id) &&
      (finalExamKey === SECOND_LECTURE_7_EXAM_KEY || examKey === SECOND_LECTURE_7_EXAM_KEY);

    const isSecondLectureEightExam =
      ["second-month-2-course", "second-term-course"].includes(course.id) &&
      (finalExamKey === SECOND_LECTURE_8_EXAM_KEY || examKey === SECOND_LECTURE_8_EXAM_KEY);

    const isThirdLectureFiveExam =
      THIRD_SECONDARY_COURSE_IDS.has(
        course.id
      ) &&
      (
        finalExamKey === THIRD_LECTURE_5_EXAM_KEY ||
        examKey === THIRD_LECTURE_5_EXAM_KEY
      );

    const isFirstLectureOneExam =
      FIRST_SECONDARY_COURSE_IDS.has(
        course.id
      ) &&
      (
        finalExamKey ===
          FIRST_LECTURE_1_EXAM_KEY ||
        examKey ===
          FIRST_LECTURE_1_EXAM_KEY
      );

    const isFirstLectureFourExam =
      FIRST_SECONDARY_COURSE_IDS.has(course.id) &&
      (finalExamKey === "firstLecture4Exam" || examKey === "firstLecture4Exam");

    const isFirstLectureFiveExam =
      FIRST_SECONDARY_COURSE_IDS.has(course.id) &&
      (finalExamKey === FIRST_LECTURE_5_EXAM_KEY || examKey === FIRST_LECTURE_5_EXAM_KEY);

    const isFirstLectureSixExam =
      (course.id === "first-month-2-course" || course.id === "first-term-course") &&
      (finalExamKey === FIRST_LECTURE_6_EXAM_KEY || examKey === FIRST_LECTURE_6_EXAM_KEY);

    const isFirstLectureSevenExam =
      (course.id === "first-month-2-course" || course.id === "first-term-course") &&
      (finalExamKey === FIRST_LECTURE_7_EXAM_KEY || examKey === FIRST_LECTURE_7_EXAM_KEY);

    const isFirstLectureEightExam =
      (course.id === "first-month-2-course" || course.id === "first-term-course") &&
      (finalExamKey === FIRST_LECTURE_8_EXAM_KEY || examKey === FIRST_LECTURE_8_EXAM_KEY);

    const isFirstFinalRevisionLecture2Exam =
      ["first-final-revision-course", "first-term-course"].includes(course.id) &&
      (finalExamKey === FIRST_FINAL_REVISION_LECTURE_2_EXAM_KEY || examKey === FIRST_FINAL_REVISION_LECTURE_2_EXAM_KEY);

    const isThirdLectureEightExam =
      ["third-month-2-course", "third-term-course"].includes(course.id) &&
      (finalExamKey === THIRD_LECTURE_8_EXAM_KEY || examKey === THIRD_LECTURE_8_EXAM_KEY);

    const isThirdLectureElevenExam =
      ["third-month-3-course", "third-term-course"].includes(course.id) &&
      (finalExamKey === THIRD_LECTURE_11_EXAM_KEY || examKey === THIRD_LECTURE_11_EXAM_KEY);

    const isThirdLectureTwelveExam =
      ["third-month-3-course", "third-term-course"].includes(course.id) &&
      (finalExamKey === THIRD_LECTURE_12_EXAM_KEY || examKey === THIRD_LECTURE_12_EXAM_KEY);

    const isThirdLectureThirteenExam =
      ["third-month-3-course", "third-month-4-course", "third-term-course"].includes(course.id) &&
      (finalExamKey === THIRD_LECTURE_13_EXAM_KEY || examKey === THIRD_LECTURE_13_EXAM_KEY);

    const isSecondLectureNineExam =
      ["second-month-3-course", "second-term-course"].includes(course.id) &&
      (finalExamKey === SECOND_LECTURE_9_EXAM_KEY || examKey === SECOND_LECTURE_9_EXAM_KEY);

    const isSecondLectureTenExam =
      ["second-month-3-course", "second-term-course"].includes(course.id) &&
      (finalExamKey === SECOND_LECTURE_10_EXAM_KEY || examKey === SECOND_LECTURE_10_EXAM_KEY);

    const isSecondLectureElevenExam =
      ["second-month-3-course", "second-term-course"].includes(course.id) &&
      (finalExamKey === SECOND_LECTURE_11_EXAM_KEY || examKey === SECOND_LECTURE_11_EXAM_KEY);

    const isSecondLectureTwelveExam =
      ["second-month-3-course", "second-term-course"].includes(course.id) &&
      (finalExamKey === SECOND_LECTURE_12_EXAM_KEY || examKey === SECOND_LECTURE_12_EXAM_KEY);

    const isSecondLectureThirteenExam =
      ["second-month-4-course", "second-term-course"].includes(course.id) &&
      (finalExamKey === SECOND_LECTURE_13_EXAM_KEY || examKey === SECOND_LECTURE_13_EXAM_KEY);

    const isThirdLectureFourteenExam =
      ["third-month-4-course", "third-term-course"].includes(course.id) &&
      (finalExamKey === THIRD_LECTURE_14_EXAM_KEY || examKey === THIRD_LECTURE_14_EXAM_KEY);

    const isThirdLectureNineExam =
      ["third-month-3-course", "third-term-course"].includes(course.id) &&
      (finalExamKey === THIRD_LECTURE_9_EXAM_KEY || examKey === THIRD_LECTURE_9_EXAM_KEY);

    if (isComprehensiveSecondMonthExam || isComprehensiveThirdExam || isComprehensiveFirstExam) {
      const courseAccess = getCourseAccess(course);
      const hasFullCourseAccess =
        hasComprehensiveCourseSubscription(course);
      const hasExamCodeAccess =
        studentData?.courseProgress?.[course.id]?.comprehensiveExamCodeUnlocked === true;
      if (!hasFullCourseAccess && !hasExamCodeAccess) {
        window.alert("اشتركي في الشهر أو فعّلي الامتحان الشامل بكود الحصة أولًا.");
        return;
      }
    } else if (isFirstLectureFourExam || isFirstLectureFiveExam || isFirstLectureSixExam || isFirstLectureSevenExam || isFirstLectureEightExam || isFirstFinalRevisionLecture2Exam) {
      // امتحانات أولى ثانوي قبل المحاضرات الرابعة والخامسة والسادسة والسابعة والثامنة؛ لا تشترط مشاهدة الفيديو أولًا.
    } else if (
      isSecondLectureOneExam
    ) {
      const secondLesson =
        Array.isArray(
          course.lessons
        )
          ? course.lessons.find(
              (
                courseLesson
              ) =>
                courseLesson?.id ===
                "lesson-2"
            )
          : null;

      if (
        !secondLesson ||
        !hasLessonAccess(
          course,
          secondLesson
        )
      ) {
        window.alert(
          "فعّل المحاضرة الثانية أولًا لفتح الامتحان."
        );

        return;
      }
    } else if (
      isSecondLectureTwoExam
    ) {
      const thirdLesson =
        Array.isArray(
          course.lessons
        )
          ? course.lessons.find(
              (courseLesson) =>
                courseLesson?.id ===
                "lesson-3"
            )
          : null;

      if (
        !thirdLesson ||
        !hasLessonAccess(
          course,
          thirdLesson
        )
      ) {
        window.alert(
          "فعّل المحاضرة الثالثة أولًا لفتح الامتحان."
        );
        return;
      }
    } else if (
      isThirdLectureOneExam
    ) {
      const secondLesson =
        Array.isArray(
          course.lessons
        )
          ? course.lessons.find(
              (
                courseLesson
              ) =>
                courseLesson?.id ===
                "lesson-2"
            )
          : null;

      if (
        !secondLesson ||
        !hasLessonAccess(
          course,
          secondLesson
        )
      ) {
        window.alert(
          "فعّل المحاضرة الثانية أولًا لفتح الامتحان."
        );

        return;
      }
    } else if (
      isThirdLectureTwoExam
    ) {
      const thirdLesson =
        Array.isArray(
          course.lessons
        )
          ? course.lessons.find(
              (
                courseLesson
              ) =>
                courseLesson?.id ===
                "lesson-3"
            )
          : null;

      if (
        !thirdLesson ||
        !hasLessonAccess(
          course,
          thirdLesson
        )
      ) {
        window.alert(
          "فعّل المحاضرة الثالثة أولًا لفتح الامتحان."
        );

        return;
      }
    } else if (
      isThirdLectureThreeExam
    ) {
      const fourthLesson =
        Array.isArray(
          course.lessons
        )
          ? course.lessons.find(
              (
                courseLesson
              ) =>
                courseLesson?.id ===
                "lesson-4"
            )
          : null;

      if (
        !fourthLesson ||
        !hasLessonAccess(
          course,
          fourthLesson
        )
      ) {
        window.alert(
          "فعّل المحاضرة الرابعة أولًا لفتح الامتحان."
        );

        return;
      }
    } else if (
      isThirdLectureFourExam
    ) {
      const fifthLesson =
        Array.isArray(
          course.lessons
        )
          ? course.lessons.find(
              (courseLesson) =>
                courseLesson?.id ===
                "lesson-5"
            )
          : null;

      if (
        !fifthLesson ||
        !hasLessonAccess(
          course,
          fifthLesson
        )
      ) {
        window.alert(
          "فعّل المحاضرة الخامسة أولًا لفتح الامتحان."
        );
        return;
      }
    } else if (
      isFirstLectureTwoExam
    ) {
      const thirdLesson =
        Array.isArray(course.lessons)
          ? course.lessons.find(
              (courseLesson) =>
                courseLesson?.id === "lesson-3"
            )
          : null;

      if (
        !thirdLesson ||
        !hasLessonAccess(course, thirdLesson)
      ) {
        window.alert(
          "فعّل المحاضرة الثالثة أولًا لفتح الامتحان."
        );
        return;
      }
    } else if (
      isSecondLectureThreeExam
    ) {
      const fourthLesson =
        Array.isArray(course.lessons)
          ? course.lessons.find(
              (courseLesson) =>
                courseLesson?.id === "lesson-4"
            )
          : null;

      if (
        !fourthLesson ||
        !hasLessonAccess(course, fourthLesson)
      ) {
        window.alert(
          "فعّل المحاضرة الرابعة أولًا لفتح الامتحان."
        );
        return;
      }
    } else if (isSecondLectureFourExam) {
      // امتحان ما قبل المحاضرة الخامسة يجب أن يفتح قبل تفعيل/فتح المحاضرة الخامسة.
      // لا نطلب صلاحية المحاضرة الخامسة هنا لأن الامتحان يسبقها.
    } else if (isSecondLectureSevenExam) {
      // امتحان ما قبل المحاضرة السابعة يفتح قبل المحاضرة ولا يتطلب مشاهدتها.
    } else if (isSecondLectureEightExam) {
      // امتحان ما قبل المحاضرة الثامنة يفتح قبل المحاضرة ولا يتطلب مشاهدتها.
    } else if (isThirdLectureEightExam) {
      // امتحان المحاضرة الثامنة لتالتة ثانوي يفتح قبل المحاضرة ولا يتطلب مشاهدتها.
    } else if (isThirdLectureNineExam) {
      // امتحان المحاضرة التاسعة لتالتة ثانوي يفتح قبل المحاضرة ولا يتطلب مشاهدتها.
    } else if (isThirdLectureElevenExam) {
      // امتحان المحاضرة الحادية عشر لتالتة ثانوي يفتح قبل المحاضرة ولا يتطلب مشاهدتها.
    } else if (isThirdLectureTwelveExam) {
      // امتحان المحاضرة الثانية عشرة لتالتة ثانوي يفتح قبل المحاضرة ولا يتطلب مشاهدتها.
    } else if (isThirdLectureFourteenExam) {
      // امتحان المحاضرة الرابعة عشرة لتالتة ثانوي يفتح قبل المحاضرة ولا يتطلب مشاهدتها.
    } else if (isThirdLectureThirteenExam) {
      // امتحان المحاضرة الثالثة عشرة لتالتة ثانوي يفتح قبل المحاضرة ولا يتطلب مشاهدتها.
    } else if (isSecondLectureNineExam || isSecondLectureTenExam || isSecondLectureElevenExam || isSecondLectureTwelveExam || isSecondLectureThirteenExam) {
      // امتحانا المحاضرتين التاسعة والعاشرة لتانية ثانوي يفتحان قبل المحاضرة ولا يتطلبان مشاهدتها.
    } else if (
      isThirdLectureFiveExam
    ) {
      const sixthLesson =
        Array.isArray(course.lessons)
          ? course.lessons.find(
              (courseLesson) =>
                courseLesson?.id === "lesson-6"
            )
          : null;

      if (
        !sixthLesson ||
        !hasLessonAccess(course, sixthLesson)
      ) {
        window.alert(
          "فعّل المحاضرة السادسة أولًا لفتح الامتحان."
        );
        return;
      }
    } else if (
      isFirstLectureOneExam
    ) {
      const secondLesson =
        Array.isArray(
          course.lessons
        )
          ? course.lessons.find(
              (
                courseLesson
              ) =>
                courseLesson?.id ===
                "lesson-2"
            )
          : null;

      if (
        !secondLesson ||
        !hasLessonAccess(
          course,
          secondLesson
        )
      ) {
        window.alert(
          "فعّل المحاضرة الثانية أولًا لفتح الامتحان."
        );

        return;
      }
    } else if (!isComprehensiveSecondMonthExam && !isComprehensiveThirdExam && !isComprehensiveFirstExam) {
      if (
        !hasLessonAccess(
          course,
          lesson
        )
      ) {
        window.alert(
          "المحاضرة مقفولة."
        );

        return;
      }

      if (
        !isLessonWatched(
          course.id,
          lesson.id
        )
      ) {
        window.alert(
          "شاهد 30% من الفيديو أولًا."
        );

        return;
      }
    }

    const selectedExamData =
      examsData[
        finalExamKey
      ];

    if (
      !selectedExamData
    ) {
      window.alert(
        "تعذر تحميل بيانات الامتحان."
      );

      console.error(
        "Exam key not found:",
        finalExamKey
      );

      return;
    }

    setSelectedExam(
      selectedExamData
    );

    setActiveLesson(
      null
    );

    window.scrollTo(
      0,
      0
    );
  }

  function closeExam() {
    setSelectedExam(
      null
    );

    window.scrollTo(
      0,
      0
    );
  }

  /*
    ============================
    مودال الفيديو
    ============================
  */

  function renderVideoModal() {
    if (
      !activeLesson
    ) {
      return null;
    }

    const videoId =
      extractYouTubeVideoId(
        activeLesson.lesson.youtubeUrl
      );

    const isMainLesson =
      activeLesson.mode ===
      "lesson";

    const lessonWatched =
      isMainLesson
        ? isLessonWatched(
            activeLesson.course.id,
            activeLesson.lesson.id
          )
        : true;

    const hasHomework =
      activeLesson.lesson
        ?.homeworkEnabled ===
        true ||
      hasValue(
        activeLesson.lesson
          ?.homeworkKey
      );

    return (
      <div className="course-lesson-overlay">
        <div className="course-lesson-modal">
          <button
            type="button"
            className="course-lesson-close"
            onClick={
              closeLesson
            }
          >
            ×
          </button>

          <h2>
            {
              activeLesson.lesson
                .title
            }
          </h2>

          {activeLesson.lesson
            .duration && (
            <p className="course-lesson-duration">
              مدة الفيديو:{" "}
              {
                activeLesson.lesson
                  .duration
              }
            </p>
          )}

          <div
            className="course-youtube-wrapper"
            style={{ position: "relative" }}
            onContextMenu={(
              event
            ) =>
              event.preventDefault()
            }
          >
            {videoId ? (
              <>
                <YouTube
                  videoId={
                    videoId
                  }
                  host="https://www.youtube-nocookie.com"
                  opts={{
                    width:
                      "100%",

                    height:
                      "100%",

                    playerVars: {
                      autoplay: 1,

                      controls: activeLesson?.lesson?.protectedVideo ? 0 : 1,

                      rel: 0,

                      playsinline: 1,

                      disablekb: 1,

                      fs: 0,

                      iv_load_policy: 3,

                      origin:
                        window.location.origin,
                    },
                  }}
                  style={{
                    width:
                      "100%",
                    height:
                      "100%",
                  }}
                  iframeClassName="youtube-course-player"
                  onReady={(
                    event
                  ) =>
                    setYoutubePlayer(
                      event.target
                    )
                  }
                  onStateChange={(
                    event
                  ) => {
                    if (
                      isMainLesson ||
                      activeLesson.mode === "homework-video" ||
                      activeLesson.mode === "solution"
                    ) {
                      setVideoIsPlaying(
                        event.data ===
                          1
                      );
                    }
                  }}
                />

                <div
                  className="youtube-link-blocker"
                  aria-hidden="true"
                />

                {activeLesson?.lesson?.protectedVideo && (
                  <>
                    {/* يخفي عنوان الفيديو وأزرار المشاركة أعلى المشغل */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: "52px",
                        background: "#000",
                        zIndex: 6,
                      }}
                    />
                    <ProtectedPlayerControls player={youtubePlayer} />
                  </>
                )}
              </>
            ) : (
              <div>
                لم تتم إضافة رابط فيديو صحيح.
              </div>
            )}
          </div>

          {isMainLesson && (
            <div className="course-watch-progress">
              <div className="course-watch-progress-heading">
                <span>
                  نسبة المشاهدة
                </span>

                <strong>
                  {lessonWatched
                    ? "تم تسجيل 30%"
                    : `${watchPercent}%`}
                </strong>
              </div>

              <div className="course-watch-progress-bar">
                <div
                  className="course-watch-progress-fill"
                  style={{
                    width: `${Math.min(
                      lessonWatched
                        ? REQUIRED_WATCH_PERCENT
                        : watchPercent,
                      100
                    )}%`,
                  }}
                />
              </div>

              <p className="course-watch-message">
                {isSavingWatch
                  ? "جاري تسجيل المشاهدة..."
                  : lessonWatched
                    ? hasHomework
                      ? "✅ تم مشاهدة 30% وفتح الواجب."
                      : "✅ تم مشاهدة 30%."
                    : hasHomework
                      ? "يتم فتح الواجب بعد مشاهدة 30% من فيديو الشرح."
                      : "استمر في مشاهدة المحاضرة."}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  /*
    ============================
    صفحة الواجب
    ============================
  */

  if (
    selectedHomework &&
    selectedHomeworkLesson &&
    selectedCourse
  ) {
    const questions =
      Array.isArray(
        selectedHomework.questions
      )
        ? selectedHomework.questions.filter(
            (
              question
            ) =>
              question.cancelled !==
              true
          )
        : [];

    const currentQuestion =
      questions[
        currentHomeworkQuestionIndex
      ] || null;

    const answeredCount =
      questions.filter(
        (
          question
        ) =>
          isHomeworkQuestionAnswered(
            question,
            homeworkAnswers[
              question.id
            ]
          )
      ).length;

    const progressPercentage =
      questions.length > 0
        ? Math.round(
            (
              answeredCount /
              questions.length
            ) *
              100
          )
        : 0;

    if (homeworkResult) {
      return (
        <section className="exam-page">
          <button
            type="button"
            className="exam-back-btn"
            onClick={
              closeHomework
            }
          >
            <FaArrowRight />

            الرجوع إلى المحاضرة
          </button>

          <div className="exam-result-card">
            <FaClipboardCheck />

            <h1>
              نتيجة الواجب
            </h1>

            <h2>
              {selectedHomework.title ||
                "واجب المحاضرة"}
            </h2>

            <strong>
              {
                homeworkResult.score
              }{" "}
              من{" "}
              {
                homeworkResult.total
              }
            </strong>

            <span>
              {
                homeworkResult.percentage
              }
              %
            </span>

            <p>
              تم تسليم الواجب وفتح
              فيديو الحل.
            </p>
          </div>

          <div className="exam-review-list">
            <h2>
              مراجعة إجاباتك
            </h2>

            {questions.map(
              (
                question,
                questionIndex
              ) => {
                const selectedAnswer =
                  homeworkAnswers[
                    question.id
                  ];

                const savedReview =
                  Array.isArray(
                    homeworkResult.reviewedAnswers
                  )
                    ? homeworkResult.reviewedAnswers.find(
                        (
                          item
                        ) =>
                          String(
                            item?.questionId
                          ) ===
                          String(
                            question.id
                          )
                      )
                    : null;

                const essay =
                  isEssayQuestion(
                    question
                  );

                const isCorrect =
                  typeof savedReview?.isCorrect ===
                  "boolean"
                    ? savedReview.isCorrect
                    : !essay &&
                        selectedAnswer ===
                          question.correctAnswer;

                return (
                  <article
                    key={
                        question.id
                    }
                    className={`exam-review-item ${
                      isCorrect
                        ? "correct"
                        : "wrong"
                    }`}
                  >
                    {isCorrect ? (
                      <FaCheckCircle />
                    ) : (
                      <FaTimesCircle />
                    )}

                    <div
                      style={{
                        width:
                          "100%",
                      }}
                    >
                      <h3>
                        السؤال{" "}
                        {questionIndex +
                          1}
                      </h3>

                      <p
                        style={{
                          fontWeight:
                            "700",
                          marginBottom:
                            "10px",
                          whiteSpace:
                            "pre-line",
                          lineHeight:
                            "1.9",
                        }}
                      >
                        {
                          renderUnderlinedQuestionText(
                            question.question
                          )
                        }
                      </p>

                      <p>
                        {isCorrect
                          ? "إجابتك صحيحة"
                          : "إجابتك غير صحيحة"}
                      </p>

                      {essay && (
                        <div
                          style={{
                            marginTop:
                              "12px",
                            padding:
                              "12px 14px",
                            borderRadius:
                              "12px",
                            background:
                              "#f8f4ef",
                            lineHeight:
                              "1.8",
                          }}
                        >
                          <strong>
                            إجابتك:
                          </strong>

                          <p
                            style={{
                              margin:
                                "6px 0 0",
                              whiteSpace:
                                "pre-line",
                            }}
                          >
                            {typeof selectedAnswer ===
                            "string"
                              ? selectedAnswer
                              : "لم يتم تسجيل إجابة"}
                          </p>
                        </div>
                      )}

                      {!essay &&
                        !isCorrect &&
                        Array.isArray(
                          question.options
                        ) &&
                        question.options[
                          question.correctAnswer
                        ] !==
                          undefined && (
                          <div
                            style={{
                              marginTop:
                                "10px",
                            }}
                          >
                            <strong>
                              الإجابة الصحيحة:{" "}
                            </strong>

                            {
                              question.options[
                                question.correctAnswer
                              ]
                            }
                          </div>
                        )}
                    </div>
                  </article>
                );
              }
            )}
          </div>
        </section>
      );
    }

    return (
      <section className="exam-page">
        <button
          type="button"
          className="exam-back-btn"
          onClick={
            closeHomework
          }
        >
          <FaArrowRight />

          الرجوع إلى المحاضرة
        </button>

        <div className="exam-header">
          <FaClipboardCheck />

          <div>
            <span>
              واجب المحاضرة
            </span>

            <h1>
              {selectedHomework.title ||
                "واجب المحاضرة"}
            </h1>

            <p>
              {
                selectedHomeworkLesson.title
              }
            </p>
          </div>
        </div>

        <div className="exam-progress-card">
          <div className="exam-progress-info">
            <span>
              السؤال{" "}
              {currentHomeworkQuestionIndex +
                1}{" "}
              من{" "}
              {questions.length}
            </span>

            <strong>
              {answeredCount} من{" "}
              {questions.length} تم
              الإجابة
            </strong>
          </div>

          <div className="exam-progress-bar">
            <div
              className="exam-progress-fill"
              style={{
                width: `${progressPercentage}%`,
              }}
            />
          </div>

          <p>
            نسبة الإنجاز:{" "}
            {progressPercentage}%
          </p>
        </div>

        <div className="exam-question-numbers">
          {questions.map(
            (
              question,
              index
            ) => {
              const answered =
                isHomeworkQuestionAnswered(
                  question,
                  homeworkAnswers[
                    question.id
                  ]
                );

              return (
                <button
                  key={
                    question.id
                  }
                  type="button"
                  className={`exam-number-btn ${
                    currentHomeworkQuestionIndex ===
                    index
                      ? "current"
                      : ""
                  } ${
                    answered
                      ? "answered"
                      : ""
                  }`}
                  onClick={() =>
                    setCurrentHomeworkQuestionIndex(
                      index
                    )
                  }
                >
                  {index + 1}
                </button>
              );
            }
          )}
        </div>

        {currentQuestion && (
          <article className="exam-question-card">
            <div className="exam-question-number">
              السؤال{" "}
              {currentHomeworkQuestionIndex +
                1}
            </div>

            <h2
              style={{
                whiteSpace:
                  "pre-line",
              }}
            >
              {
                renderUnderlinedQuestionText(
                  currentQuestion.question
                )
              }
            </h2>

            {isEssayQuestion(
              currentQuestion
            ) ? (
              <div
                style={{
                  marginTop:
                    "20px",
                }}
              >
                <textarea
                  value={
                    typeof homeworkAnswers[
                      currentQuestion.id
                    ] === "string"
                      ? homeworkAnswers[
                          currentQuestion.id
                        ]
                      : ""
                  }
                  onChange={(
                    event
                  ) =>
                    handleHomeworkEssayAnswer(
                      currentQuestion.id,
                      event.target.value
                    )
                  }
                  placeholder="اكتب إجابتك هنا..."
                  disabled={
                    isSubmittingHomework
                  }
                  rows={7}
                  style={{
                    width:
                      "100%",
                    boxSizing:
                      "border-box",
                    minHeight:
                      "160px",
                    padding:
                      "16px",
                    border:
                      "2px solid #d7c2ae",
                    borderRadius:
                      "14px",
                    fontSize:
                      "17px",
                    fontFamily:
                      "inherit",
                    lineHeight:
                      "1.9",
                    resize:
                      "vertical",
                    direction:
                      "rtl",
                    textAlign:
                      "right",
                    outline:
                      "none",
                    color:
                      "#3e2a1d",
                    background:
                      "#fff",
                  }}
                />

                <p
                  style={{
                    margin:
                      "10px 0 0",
                    fontSize:
                      "14px",
                    lineHeight:
                      "1.8",
                    color:
                      "#6f6258",
                  }}
                >
                  اكتب إجابتك بطريقتك،
                  وسيتم تصحيح السؤال
                  المقالي بالذكاء
                  الاصطناعي حسب المعنى.
                </p>
              </div>
            ) : (
              <div className="exam-options-list">
                {Array.isArray(
                  currentQuestion.options
                ) &&
                  currentQuestion.options.map(
                    (
                      option,
                      optionIndex
                    ) => {
                      const selected =
                        homeworkAnswers[
                          currentQuestion.id
                        ] ===
                        optionIndex;

                      return (
                        <button
                          key={
                            optionIndex
                          }
                          type="button"
                          className={`exam-option-btn ${
                            selected
                              ? "selected"
                              : ""
                          }`}
                          disabled={
                            isSubmittingHomework
                          }
                          onClick={() =>
                            handleHomeworkAnswer(
                              currentQuestion.id,
                              optionIndex
                            )
                          }
                        >
                          <span className="exam-option-letter">
                            {
                              [
                                "أ",
                                "ب",
                                "ج",
                                "د",
                              ][
                                optionIndex
                              ]
                            }
                          </span>

                          <span>
                            {option}
                          </span>
                        </button>
                      );
                    }
                  )}
              </div>
            )}
          </article>
        )}

        <div className="exam-navigation-buttons">
          <button
            type="button"
            className="exam-navigation-btn previous"
            disabled={
              currentHomeworkQuestionIndex ===
                0 ||
              isSubmittingHomework
            }
            onClick={() =>
              setCurrentHomeworkQuestionIndex(
                (
                  previous
                ) =>
                  Math.max(
                    previous -
                      1,
                    0
                  )
              )
            }
          >
            <FaArrowRight />

            السابق
          </button>

          {currentHomeworkQuestionIndex <
          questions.length -
            1 ? (
            <button
              type="button"
              className="exam-navigation-btn next"
              disabled={
                isSubmittingHomework
              }
              onClick={() =>
                setCurrentHomeworkQuestionIndex(
                  (
                    previous
                  ) =>
                    Math.min(
                      previous +
                        1,
                      questions.length -
                        1
                    )
                )
              }
            >
              التالي

              <FaArrowRight
                style={{
                  transform:
                    "rotate(180deg)",
                }}
              />
            </button>
          ) : (
            <button
              type="button"
              className="exam-submit-btn"
              disabled={
                isSubmittingHomework
              }
              onClick={
                submitHomework
              }
            >
              {isSubmittingHomework
                ? "جاري تصحيح وتسليم الواجب..."
                : "تسليم الواجب"}
            </button>
          )}
        </div>
      </section>
    );
  }

  /*
    ============================
    صفحة الامتحان
    ============================
  */

  if (
    selectedExam
  ) {
    return (
      <Exam
        exam={
          selectedExam
        }
        currentStudent={
          studentData ||
          currentStudent
        }
        onBack={
          closeExam
        }
      />
    );
  }

  /*
    ============================
    محتوى الكورس
    ============================
  */

  if (
    selectedCourse
  ) {
    return (
      <>
        <CourseContent
          course={
            selectedCourse
          }
          isThirdLecture1ExamCompleted={isExamCompleted(
            THIRD_LECTURE_1_EXAM_ID
          )}
          isThirdLecture2ExamCompleted={isExamCompleted(
            THIRD_LECTURE_2_EXAM_ID
          )}
          isThirdLecture3ExamCompleted={isExamCompleted(
            THIRD_LECTURE_3_EXAM_ID
          )}
          isThirdLecture4ExamCompleted={isExamCompleted(
            THIRD_LECTURE_4_EXAM_ID
          )}
          isFirstLecture1ExamCompleted={isExamCompleted(
            FIRST_LECTURE_1_EXAM_ID
          )}
          isFirstLecture2ExamCompleted={isExamCompleted(
            FIRST_LECTURE_2_EXAM_ID
          )}
          isFirstLecture4ExamCompleted={isExamCompleted(
            FIRST_LECTURE_4_EXAM_ID
          )}
          isFirstLecture5ExamCompleted={isExamCompleted(
            FIRST_LECTURE_5_EXAM_ID
          )}
          isFirstLecture6ExamCompleted={isExamCompleted(
            FIRST_LECTURE_6_EXAM_ID
          )}
          isFirstLecture7ExamCompleted={isExamCompleted(
            FIRST_LECTURE_7_EXAM_ID
          )}
          isFirstLecture8ExamCompleted={isExamCompleted(
            FIRST_LECTURE_8_EXAM_ID
          )}
          isFirstFinalRevisionLecture2ExamCompleted={isExamCompleted(
            FIRST_FINAL_REVISION_LECTURE_2_EXAM_ID
          )}
          isSecondLecture1ExamCompleted={isExamCompleted(
            SECOND_LECTURE_1_EXAM_ID
          )}
          isSecondLecture2ExamCompleted={isExamCompleted(
            SECOND_LECTURE_2_EXAM_ID
          )}
          isSecondLecture3ExamCompleted={isExamCompleted(
            SECOND_LECTURE_3_EXAM_ID
          )}
          isSecondLecture4ExamCompleted={isExamCompleted(
            SECOND_LECTURE_4_EXAM_ID
          )}
          isSecondLecture7ExamCompleted={isExamCompleted(
            SECOND_LECTURE_7_EXAM_ID
          )}
          isSecondLecture8ExamCompleted={isExamCompleted(
            SECOND_LECTURE_8_EXAM_ID
          )}
          isSecondLecture9ExamCompleted={isExamCompleted(
            SECOND_LECTURE_9_EXAM_ID
          )}
          isSecondLecture10ExamCompleted={isExamCompleted(
            SECOND_LECTURE_10_EXAM_ID
          )}
          isSecondLecture11ExamCompleted={isExamCompleted(
            SECOND_LECTURE_11_EXAM_ID
          )}
          isSecondLecture12ExamCompleted={isExamCompleted(
            SECOND_LECTURE_12_EXAM_ID
          )}
          isSecondLecture13ExamCompleted={isExamCompleted(
            SECOND_LECTURE_13_EXAM_ID
          )}
          isSecondComprehensiveExamCompleted={
            isExamCompleted("secondMonthComprehensiveExam") ||
            isExamCompleted("second-month-comprehensive") ||
            isExamCompleted("comprehensive-exam")
          }
          isThirdLecture5ExamCompleted={isExamCompleted(
            THIRD_LECTURE_5_EXAM_ID
          )}
          isThirdLecture8ExamCompleted={isExamCompleted(
            THIRD_LECTURE_8_EXAM_ID
          )}
          isThirdLecture9ExamCompleted={isExamCompleted(
            THIRD_LECTURE_9_EXAM_ID
          )}
          isThirdLecture11ExamCompleted={isExamCompleted(
            THIRD_LECTURE_11_EXAM_ID
          )}
          isThirdLecture12ExamCompleted={isExamCompleted(
            THIRD_LECTURE_12_EXAM_ID
          )}
          isThirdLecture13ExamCompleted={isExamCompleted(
            THIRD_LECTURE_13_EXAM_ID
          )}
          isThirdLecture14ExamCompleted={isExamCompleted(
            THIRD_LECTURE_14_EXAM_ID
          )}
          isThirdComprehensiveExamCompleted={
            isExamCompleted("comprehensive-exam") ||
            isExamCompleted("thirdMonthComprehensiveExam") ||
            isExamCompleted("third-month-comprehensive")
          }
          isCenterStudent={studentData?.studentType === "center"}
          onBack={
            closeCourseContent
          }
          isLessonUnlocked={(
            lesson
          ) =>
            hasLessonAccess(
              selectedCourse,
              lesson
            )
          }
          getLessonWatched={(
            lesson
          ) =>
            isLessonWatched(
              selectedCourse.id,
              lesson.id
            )
          }
          getHomeworkSubmitted={(
            lesson
          ) =>
            isHomeworkSubmitted(
              selectedCourse,
              lesson
            )
          }
          lessonActivationCodes={
            lessonActivationCodes
          }
          onLessonCodeChange={
            handleLessonCodeChange
          }
          activatingLessonId={
            activatingLessonId
          }
          comprehensiveExamCode={comprehensiveExamCode}
          onComprehensiveExamCodeChange={setComprehensiveExamCode}
          activatingComprehensiveExam={activatingComprehensiveExam}
          hasComprehensiveExamCodeAccess={
            comprehensiveExamCodeAccess[selectedCourse.id] === true ||
            studentData?.courseProgress?.[selectedCourse.id]?.comprehensiveExamCodeUnlocked === true
          }
          hasComprehensiveCourseSubscription={
            hasComprehensiveCourseSubscription(selectedCourse)
          }
          onActivateComprehensiveExamCode={() =>
            activateComprehensiveExamCode(selectedCourse)
          }
          onActivateLessonCode={(
            lesson
          ) =>
            activateLessonCode(
              selectedCourse,
              lesson
            )
          }
          onOpenVideo={(
            lesson
          ) =>
            openLesson(
              selectedCourse,
              lesson
            )
          }
          onOpenPdf={(
            lesson
          ) =>
            openPdf(
              lesson
            )
          }
          onOpenHomework={(
            lesson
          ) =>
            openHomework(
              lesson
            )
          }
          onOpenHomeworkSolution={(
            lesson,
            solutionUrl
          ) =>
            openHomeworkSolution(
              selectedCourse,
              lesson,
              solutionUrl
            )
          }
          onOpenExam={(
            lesson,
            examKey
          ) =>
            openExam(
              selectedCourse,
              lesson,
              examKey
            )
          }
        />

        {renderVideoModal()}
      </>
    );
  }

  /*
    ============================
    جميع الكورسات
    ============================
  */

  return (
    <>
      <section className="all-courses-page">
        <div className="all-courses-title">
          <FaBookOpen />

          <div>
            <h1>
              جميع الكورسات
            </h1>

            <p>
              الكورسات المتاحة لطلاب{" "}
              {studentGrade ||
                "المرحلة الثانوية"}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="all-courses-empty">
            <div className="all-courses-empty-icon">
              <FaGraduationCap />
            </div>

            <h2>
              جاري تحميل الكورسات...
            </h2>
          </div>
        ) : coursesError ? (
          <div className="all-courses-empty">
            <h2>
              حدث خطأ
            </h2>

            <p>
              {coursesError}
            </p>
          </div>
        ) : visibleCourses.length ===
          0 ? (
          <div className="all-courses-empty">
            <div className="all-courses-empty-icon">
              <FaGraduationCap />
            </div>

            <h2>
              مفيش كورسات متاحة حاليًا
            </h2>
          </div>
        ) : (
          <div className="courses-shop-grid">
            {visibleCourses.map(
              (
                course
              ) => {
                const paid =
                  isPaidCourse(
                    course
                  );

                const unlocked =
                  hasCourseAccess(
                    course
                  );

                const courseAccess =
                  getCourseAccess(
                    course
                  );

                const hasWholeCourseAccess =
                  !paid ||
                  (
                    unlocked &&
                    courseAccess?.accessType !==
                      "lesson"
                  );

                return (
                  <article
                    className="course-shop-card"
                    key={
                      course.id
                    }
                  >
                    <div className="course-shop-main">
                      <div className="course-shop-image-wrapper">
                        <img
                          src={getCourseImage(
                            course
                          )}
                          alt={
                            course.title ||
                            "صورة الكورس"
                          }
                          className="course-shop-image"
                          style={
                            course.id === "first-month-2-course"
                              ? {
                                  objectFit: "contain",
                                  objectPosition: "center center",
                                  width: "100%",
                                  height: "100%",
                                }
                              : {
                                  objectFit: "contain",
                                  objectPosition: "center center",
                                  width: "100%",
                                  height: "100%",
                                }
                          }
                        />

                        <span
                          style={{
                            position:
                              "absolute",
                            top:
                              "14px",
                            right:
                              "14px",
                            padding:
                              "8px 14px",
                            borderRadius:
                              "30px",
                            background:
                              paid
                                ? hasWholeCourseAccess
                                  ? "#168d55"
                                  : "#31271f"
                                : "#168d55",
                            color:
                              "#fff",
                            fontWeight:
                              "bold",
                          }}
                        >
                          {!paid
                            ? "مجاني"
                            : hasWholeCourseAccess
                              ? "مشترك"
                              : courseAccess?.accessType ===
                                  "lesson"
                                ? "عندك محاضرة مفعلة"
                                : "اشتراك"}
                        </span>
                      </div>

                      <div className="course-shop-content">
                        <span className="course-shop-grade">
                          {course.grade ||
                            studentGrade}
                        </span>

                        <h2>
                          {course.title ||
                            "كورس اللغة العربية"}
                        </h2>

                        <p>
                          {course.description ||
                            "شرح منظم وتدريبات واختبارات."}
                        </p>

                        <div className="course-shop-footer">
                          <strong>
                            {getDisplayedPrice(
                              course.price
                            )}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="course-card-actions">
                      <button
                        type="button"
                        className="course-content-btn"
                        onClick={() =>
                          openCourseContent(
                            course
                          )
                        }
                      >
                        <FaBookOpen />
                        محتوى الكورس
                      </button>

                      {hasWholeCourseAccess ? (
                        <button
                          type="button"
                          className="course-start-btn"
                          disabled={
                            !course.lessons
                              ?.length
                          }
                          onClick={() => {
                            const firstAvailable =
                              course.lessons?.find(
                                (
                                  lesson
                                ) =>
                                  hasLessonAccess(
                                    course,
                                    lesson
                                  ) &&
                                  hasValue(
                                    lesson.youtubeUrl ||
                                      lesson.videoUrl
                                  )
                              );

                            if (
                              firstAvailable
                            ) {
                              openLesson(
                                course,
                                firstAvailable
                              );
                            } else {
                              openCourseContent(
                                course
                              );
                            }
                          }}
                        >
                          <FaPlay />
                          ابدأ
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="course-start-btn"
                            onClick={() =>
                              openCourseSubscription(
                                course
                              )
                            }
                          >
                            <FaWhatsapp />
                            اشترك الآن
                          </button>

                          <div
                            style={{
                              width:
                                "100%",
                              marginTop:
                                "12px",
                            }}
                          >
                            <input
                              type="text"
                              value={
                                activationCodes[
                                  course.id
                                ] ||
                                ""
                              }
                              onChange={(
                                event
                              ) =>
                                handleActivationCodeChange(
                                  course.id,
                                  event.target.value
                                )
                              }
                              placeholder="كود الشهر أو الترم"
                              autoComplete="off"
                              maxLength={
                                20
                              }
                              style={{
                                width:
                                  "100%",
                                minHeight:
                                  "48px",
                                padding:
                                  "10px 14px",
                                borderRadius:
                                  "12px",
                                border:
                                  "1px solid #d7c2ae",
                                fontSize:
                                  "16px",
                                fontWeight:
                                  "700",
                                textAlign:
                                  "center",
                                boxSizing:
                                  "border-box",
                                marginBottom:
                                  "10px",
                                direction:
                                  "ltr",
                                color:
                                  "#222",
                                background:
                                  "#fff",
                                WebkitTextFillColor:
                                  "#222",
                                caretColor:
                                  "#222",
                              }}
                            />

                            <button
                              type="button"
                              className="course-content-btn"
                              style={{
                                width:
                                  "100%",
                              }}
                              disabled={
                                activatingCourseId ===
                                course.id
                              }
                              onClick={() =>
                                activateCourseCode(
                                  course
                                )
                              }
                            >
                              {activatingCourseId ===
                              course.id
                                ? "جاري التفعيل..."
                                : "تفعيل اشتراك الكورس"}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}
      </section>

      {renderVideoModal()}
    </>
  );
}

export default AllCourses;
