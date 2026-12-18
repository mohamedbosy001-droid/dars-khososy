import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import YouTube from "react-youtube";

import {
  doc,
  getDoc,
  runTransaction,
  Timestamp,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "./firebase";
import useVideoWatchTracking from "./useVideoWatchTracking";

import homeworkData from "./homeworkData";

import {
  FaArrowRight,
  FaArrowLeft,
  FaCheckCircle,
  FaTimesCircle,
  FaClipboardCheck,
  FaLock,
  FaPlay,
  FaChevronLeft,
} from "react-icons/fa";

import "./Homework.css";

const AI_GRADER_URL =
  "https://dars-khososy-ai-grader.mohamedbosy001.workers.dev/";

/* =========================================================
   Helpers عامة
========================================================= */

function normalizeGrade(value) {
  const text = String(value || "")
    .trim()
    .replace(/^الصف\s+/u, "");

  if (
    text.includes("الأول") ||
    text.includes("الاول") ||
    text.includes("أولى") ||
    text.includes("اولى")
  ) {
    return "الأول الثانوي";
  }

  if (
    text.includes("الثاني") ||
    text.includes("الثانى") ||
    text.includes("تاني") ||
    text.includes("تانية")
  ) {
    return "الثاني الثانوي";
  }

  if (
    text.includes("الثالث") ||
    text.includes("تالت") ||
    text.includes("تالتة")
  ) {
    return "الثالث الثانوي";
  }

  return text;
}

function normalizeArabicText(value) {
  return String(value || "")
    .trim()
    .toLowerCase()

    /* إزالة التشكيل */
    .replace(
      /[\u0617-\u061A\u064B-\u0652]/g,
      ""
    )

    /* إزالة التطويل */
    .replace(/ـ/g, "")

    /* توحيد الألف */
    .replace(/[أإآٱ]/g, "ا")

    /* توحيد الياء */
    .replace(/ى/g, "ي")

    /* توحيد الهاء والتاء المربوطة */
    .replace(/ة/g, "ه")

    /* إزالة علامات الترقيم */
    .replace(
      /[.,،؛;:!?؟"'“”‘’()[\]{}]/g,
      " "
    )

    /* المسافات */
    .replace(/\s+/g, " ")
    .trim();
}

function isEssayQuestion(question) {
  return (
    question?.type === "essay" ||
    !Array.isArray(question?.options)
  );
}

function isQuestionAnswered(
  question,
  answer
) {
  if (question?.cancelled) {
    return true;
  }

  if (isEssayQuestion(question)) {
    return (
      typeof answer === "string" &&
      answer.trim().length > 0
    );
  }

  return (
    answer !== undefined &&
    answer !== null
  );
}

function getQuestionDisplayNumber(
  question,
  index
) {
  return (
    question?.number ??
    question?.questionNumber ??
    index + 1
  );
}

/* =========================================================
   تصحيح المقالي
========================================================= */

async function gradeEssayWithAI(
  studentAnswer,
  question
) {
  const cleanStudentAnswer =
    String(studentAnswer || "").trim();

  const acceptedAnswers =
    Array.isArray(question?.acceptedAnswers)
      ? question.acceptedAnswers
          .map((answer) =>
            String(answer || "").trim()
          )
          .filter(Boolean)
      : [];

  if (
    !cleanStudentAnswer ||
    acceptedAnswers.length === 0
  ) {
    return false;
  }

  const normalizedStudent =
    normalizeArabicText(
      cleanStudentAnswer
    );

  const hasExactMatch =
    acceptedAnswers.some(
      (acceptedAnswer) =>
        normalizeArabicText(
          acceptedAnswer
        ) === normalizedStudent
    );

  if (hasExactMatch) {
    return true;
  }

  const response = await fetch(
    AI_GRADER_URL,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        question:
          question?.question || "",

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
    data?.success !== true ||
    typeof data?.isCorrect !==
      "boolean"
  ) {
    throw new Error(
      "AI_GRADING_FAILED"
    );
  }

  return data.isCorrect;
}

function getImportantWords(text) {
  const ignoredWords = new Set([
    "هو",
    "هي",
    "في",
    "من",
    "على",
    "عن",
    "الى",
    "إلى",
    "و",
    "او",
    "أو",
    "ان",
    "إن",
    "انه",
    "أنه",
    "لان",
    "لأن",
    "ب",
    "ال",
    "اسلوب",
    "أسلوب",
    "وسيله",
    "وسيلة",
    "نوع",
  ]);

  return normalizeArabicText(text)
    .split(" ")
    .map((word) => word.trim())
    .filter(
      (word) =>
        word.length > 1 &&
        !ignoredWords.has(word)
    );
}

function calculateAnswerSimilarity(
  firstText,
  secondText
) {
  const firstWords =
    getImportantWords(firstText);

  const secondWords =
    getImportantWords(secondText);

  if (
    firstWords.length === 0 ||
    secondWords.length === 0
  ) {
    return 0;
  }

  const firstSet = new Set(
    firstWords
  );

  const secondSet = new Set(
    secondWords
  );

  let common = 0;

  firstSet.forEach((word) => {
    if (secondSet.has(word)) {
      common += 1;
    }
  });

  const largestLength = Math.max(
    firstSet.size,
    secondSet.size
  );

  if (largestLength === 0) {
    return 0;
  }

  return common / largestLength;
}

function isEssayAnswerCorrect(
  studentAnswer,
  question
) {
  const normalizedStudent =
    normalizeArabicText(
      studentAnswer
    );

  if (!normalizedStudent) {
    return false;
  }

  const acceptedAnswers =
    Array.isArray(
      question?.acceptedAnswers
    )
      ? question.acceptedAnswers
      : [];

  if (
    acceptedAnswers.length === 0
  ) {
    return false;
  }

  for (const acceptedAnswer of acceptedAnswers) {
    const normalizedAccepted =
      normalizeArabicText(
        acceptedAnswer
      );

    if (
      normalizedStudent ===
      normalizedAccepted
    ) {
      return true;
    }

    const studentWords =
      getImportantWords(
        normalizedStudent
      );

    const acceptedWords =
      getImportantWords(
        normalizedAccepted
      );

    if (
      studentWords.length <= 1 ||
      acceptedWords.length <= 1
    ) {
      continue;
    }

    const similarity =
      calculateAnswerSimilarity(
        normalizedStudent,
        normalizedAccepted
      );

    if (similarity >= 0.7) {
      return true;
    }
  }

  return false;
}

/* =========================================================
   الواجب الأول - تالتة ثانوي
========================================================= */

const FIRST_HOMEWORK_CANCELLED_QUESTIONS = [
  7,
  17,
  18,
  19,
  24,
  26,
  27,
  33,
];

const FIRST_HOMEWORK_CORRECT_ANSWERS = {
  1: 1,
  2: 1,
  3: 0,
  4: 1,
  5: 1,
  6: 2,

  8: 1,
  9: 3,
  10: 2,
  11: 2,
  12: 0,
  13: 1,
  14: 1,
  15: 3,
  16: 1,

  20: 0,
  21: 1,
  22: 1,
  23: 3,

  25: 2,

  28: 2,
  29: 0,
  30: 1,
  31: 1,
  32: 0,

  34: 1,
  35: 3,
  36: 1,
  37: 2,
};

const FIRST_HOMEWORK_QUESTIONS =
  Array.from(
    {
      length: 37,
    },
    (_, index) => {
      const questionNumber =
        index + 1;

      const isCancelled =
        FIRST_HOMEWORK_CANCELLED_QUESTIONS.includes(
          questionNumber
        );

      return {
        id: `homework-1-q${questionNumber}`,

        questionNumber,

        question: `السؤال ${questionNumber}`,

        options: [
          "أ",
          "ب",
          "ج",
          "د",
        ],

        cancelled:
          isCancelled,

        correctAnswer:
          isCancelled
            ? null
            : FIRST_HOMEWORK_CORRECT_ANSWERS[
                questionNumber
              ],
      };
    }
  );

/* =========================================================
   الواجب الثاني - تالتة ثانوي
========================================================= */

const SECOND_HOMEWORK_CORRECT_ANSWERS = {
  1: 3,
  2: 1,
  3: 0,
  4: 3,
  5: 1,
  6: 2,
  7: 1,
  8: 1,
  9: 1,
  10: 1,
  11: 2,
  12: 0,
  13: 1,
  14: 0,
  15: 3,
  16: 0,
  17: 1,
  18: 2,
  19: 0,
  20: 1,
};

const SECOND_HOMEWORK_QUESTIONS =
  Array.from(
    {
      length: 20,
    },
    (_, index) => {
      const questionNumber =
        index + 1;

      return {
        id: `third-homework-2-q${questionNumber}`,

        questionNumber,

        question: `السؤال ${questionNumber}`,

        options: [
          "أ",
          "ب",
          "ج",
          "د",
        ],

        cancelled: false,

        correctAnswer:
          SECOND_HOMEWORK_CORRECT_ANSWERS[
            questionNumber
          ],
      };
    }
  );

/* =========================================================
   الواجب الرابع - تالتة ثانوي
========================================================= */

const FOURTH_HOMEWORK_CORRECT_ANSWERS = {
  1: 2,
  2: 1,
  3: 0,
  4: 0,
  5: 3,
  6: 3,
  7: 3,
  8: 3,
  9: 0,
  10: 1,
  11: 1,
  12: 2,
  13: 2,
  14: 3,
  15: 2,
  16: 1,
  17: 3,
  18: 2,
  19: 2,
  20: 3,
  21: 3,
  22: 1,
  23: 2,
  24: 2,
  25: 1,
  26: 2,
  27: 2,
  28: 2,
  29: 3,
};

const FOURTH_HOMEWORK_QUESTIONS =
  Array.from(
    {
      length: 29,
    },
    (_, index) => {
      const questionNumber =
        index + 1;

      return {
        id: `third-homework-4-q${questionNumber}`,

        questionNumber,

        question: `السؤال ${questionNumber}`,

        options: [
          "أ",
          "ب",
          "ج",
          "د",
        ],

        cancelled: false,

        correctAnswer:
          FOURTH_HOMEWORK_CORRECT_ANSWERS[
            questionNumber
          ],
      };
    }
  );

/* =========================================================
   واجب تانية ثانوي من homeworkData
========================================================= */

const SECOND_CENTER_HOMEWORK_SOURCE =
  homeworkData?.[
    "second-center-homework-1"
  ] || null;

const SECOND_CENTER_HOMEWORK =
  SECOND_CENTER_HOMEWORK_SOURCE
    ? {
        ...SECOND_CENTER_HOMEWORK_SOURCE,

        id:
          SECOND_CENTER_HOMEWORK_SOURCE.id ||
          "second-center-homework-1",

        title:
          SECOND_CENTER_HOMEWORK_SOURCE.title ||
          "واجب تانية ثانوي",

        grade:
          SECOND_CENTER_HOMEWORK_SOURCE.grade ||
          "الثاني الثانوي",

        studentType: "center",

        centerOnly: true,

        videoId:
          SECOND_CENTER_HOMEWORK_SOURCE.videoId ||
          "LosP4RjBCfM",

        videoOnly: true,

        questions: [],
      }
    : null;

/* =========================================================
   واجب المحاضرة الثالثة - تالتة ثانوي سنتر
========================================================= */

const THIRD_CENTER_HOMEWORK_SOURCE =
  homeworkData?.[
    "third-center-homework-3"
  ] || null;

const THIRD_CENTER_HOMEWORK =
  THIRD_CENTER_HOMEWORK_SOURCE
    ? {
        ...THIRD_CENTER_HOMEWORK_SOURCE,

        id:
          THIRD_CENTER_HOMEWORK_SOURCE.id ||
          "third-center-homework-3",

        title:
          THIRD_CENTER_HOMEWORK_SOURCE.title ||
          "واجب المحاضرة الثالثة",

        grade:
          THIRD_CENTER_HOMEWORK_SOURCE.grade ||
          "الثالث الثانوي",

        studentType: "center",

        centerOnly: true,

        videoId:
          THIRD_CENTER_HOMEWORK_SOURCE.videoId ||
          "jC7MQZ58tjQ",

        questions:
          Array.isArray(
            THIRD_CENTER_HOMEWORK_SOURCE.questions
          )
            ? THIRD_CENTER_HOMEWORK_SOURCE.questions
            : [],
      }
    : null;

/* =========================================================
   استثناء فيديو فقط - أولى ثانوي
========================================================= */

const FIRST_CENTER_VIDEO_ONLY = {
  id: "first-center-video-only-1",

  title:
    "فيديو واجب أولى ثانوي",

  grade:
    "الأول الثانوي",

  studentType:
    "center",

  centerOnly: true,

  videoOnly: true,

  videoId:
    "6EIMOag2I_g",

  questions: [],
};

/* =========================================================
   فيديو واجب المحاضرة الثانية - أولى ثانوي
========================================================= */

const FIRST_CENTER_LECTURE_2_VIDEO_ONLY = {
  id: "first-center-video-only-2",

  title:
    "واجب المحاضرة الثانية",

  grade:
    "الأول الثانوي",

  studentType:
    "center",

  centerOnly: true,

  videoOnly: true,

  videoId:
    "Y0OzJglU-BE",

  questions: [],
};

/* =========================================================
   فيديو واجب المحاضرة الثالثة - أولى ثانوي
========================================================= */

const FIRST_CENTER_LECTURE_3_VIDEO_ONLY = {
  id: "first-center-video-only-3",

  title:
    "واجب المحاضرة الثالثة",

  grade:
    "الأول الثانوي",

  studentType:
    "center",

  centerOnly: true,

  videoOnly: true,

  videoId:
    "Rn3U3YRgLBY",

  questions: [],
};

/* =========================================================
   واجب كاد وأخواتها - أولى ثانوي
   فيديو فقط بدون أسئلة
========================================================= */

const FIRST_CENTER_KADA_VIDEO_ONLY = {
  id: "first-center-kada-video-only",

  title:
    "واجب كاد وأخواتها",

  grade:
    "الأول الثانوي",

  studentType:
    "center",

  centerOnly: true,

  videoOnly: true,

  videoId:
    "jh8dpn6DIhQ",

  questions: [],
};


/* =========================================================
   فيديو واجب درس اسم الفاعل - أولى ثانوي سنتر
   فيديو فقط، ويظهر لطلاب السنتر في قسم تسليم الواجب
========================================================= */

const FIRST_CENTER_ACTIVE_PARTICIPLE_HOMEWORK = {
  id: "first-center-active-participle-homework-video",

  title: "فيديو واجب درس اسم الفاعل",

  grade: "الأول الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "0ERBMDds67w",

  questions: [],
};

/* =========================================================
   واجب الأدب في عصر صدر الإسلام - أولى ثانوي سنتر
   فيديو فقط، ويظهر لطلاب السنتر في قسم تسليم الواجب
========================================================= */

const FIRST_CENTER_ISLAMIC_LITERATURE_HOMEWORK_SOURCE =
  homeworkData?.[
    "first-center-islamic-literature-homework-video"
  ] || {};

const FIRST_CENTER_ISLAMIC_LITERATURE_HOMEWORK = {
  ...FIRST_CENTER_ISLAMIC_LITERATURE_HOMEWORK_SOURCE,

  id: "first-center-islamic-literature-homework-video",

  title:
    "واجب سنتر الأدب في عصر صدر الإسلام",

  grade:
    "الأول الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "Q6ADoI9RUNU",

  questions: [],
};

/* =========================================================
   استثناء فيديو فقط - تانية ثانوي
========================================================= */

const SECOND_CENTER_VIDEO_ONLY = {
  id: "second-center-video-only-1",

  title:
    "واجب المحاضرة الثانية",

  grade:
    "الثاني الثانوي",

  studentType:
    "center",

  centerOnly: true,

  videoOnly: true,

  videoId:
    "zZrN1lDZGJw",

  questions: [],
};
/* =========================================================
   واجب المحاضرة الثالثة - تانية ثانوي سنتر
   فيديو فقط
========================================================= */

const SECOND_CENTER_LECTURE_3_VIDEO_ONLY = {
  id: "second-center-lecture-3-video-only",

  title:
    "واجب المحاضرة الثالثة الممنوع من الصرف",

  grade:
    "الثاني الثانوي",

  studentType:
    "center",

  centerOnly: true,

  videoOnly: true,

  videoId:
    "831X7hehJ2k",

  questions: [],
};

/* =========================================================
   واجب المحاضرة الرابعة - تانية ثانوي
   البلاغة
   فيديو فقط
========================================================= */

const SECOND_CENTER_LECTURE_4_VIDEO_ONLY = {
  id: "second-center-lecture-4-video-only",

  title:
    "واجب المحاضرة الرابعة البلاغة",

  grade:
    "الثاني الثانوي",

  studentType:
    "center",

  centerOnly: true,

  videoOnly: true,

  videoId:
    "2yjNltfldpc",

  questions: [],
};

/* =========================================================
   واجب المحاضرة الخامسة - تانية ثانوي سنتر
   فيديو فقط
========================================================= */

const SECOND_CENTER_LECTURE_5_VIDEO_ONLY = {
  id: "second-center-lecture-5-video-only",

  title:
    "واجب المحاضرة الخامسة الخلق جوهر الفضيلة",

  grade:
    "الثاني الثانوي",

  studentType:
    "center",

  centerOnly: true,

  videoOnly: true,

  videoId:
    "reqBg9w_j5E",

  questions: [],
};


/* =========================================================
   واجب المحاضرة السادسة - تانية ثانوي سنتر
   نص العلم نور - فيديو فقط
========================================================= */

const SECOND_CENTER_LECTURE_6_VIDEO_ONLY = {
  id: "second-center-lecture-6-video-only",

  title:
    "واجب المحاضرة السادسة نص العلم نور",

  grade:
    "الثاني الثانوي",

  studentType:
    "center",

  centerOnly: true,

  videoOnly: true,

  videoId:
    "RfgqUnuRJ6k",

  questions: [],
};


/* =========================================================
   واجب المحاضرة السابعة - تانية ثانوي سنتر
   الهمزات والتاء المربوطة والهاء المربوطة وعودة الروح
   فيديو فقط
========================================================= */

const SECOND_CENTER_LECTURE_7_VIDEO_ONLY = {
  id: "second-center-lecture-7-video-only",

  title:
    "واجب المحاضرة السابعة الهمزات والتاء المربوطة والهاء المربوطة وعودة الروح",

  grade:
    "الثاني الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "kisG2zxuVJ0",

  questions: [],
};


/* =========================================================
   واجب المحاضرة الثامنة - تانية ثانوي سنتر
   التقنية وصناعة الرأي - قراءة، فيديو فقط
========================================================= */

const SECOND_CENTER_LECTURE_8_VIDEO_ONLY = {
  id: "second-center-lecture-8-video-only",

  title: "واجب المحاضرة الثامنة التقنية وصناعة الرأي قراءة",

  grade: "الثاني الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "UP18Ej_H_ts",

  questions: [],
};

/* =========================================================
   واجب بين الذوق والعقل - تانية ثانوي سنتر
   فيديو فقط
========================================================= */

const SECOND_CENTER_DHAWQ_AQL_VIDEO_ONLY = {
  id: "second-center-dhawq-aql-video-only",

  title: "واجب بين الذوق والعقل",

  grade: "الثاني الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "U1KHouneduU",

  questions: [],
};


/* =========================================================
   واجب المحاضرة الخامسة - تالتة ثانوي
========================================================= */

const FIFTH_HOMEWORK_QUESTIONS = [
  {
    id: "third-homework-5-q1",
    question: "السؤال 1",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 3,
  },
  {
    id: "third-homework-5-q2",
    question: "السؤال 2",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 2,
  },
  {
    id: "third-homework-5-q3",
    question: "السؤال 3",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 2,
  },
  {
    id: "third-homework-5-q4",
    question: "السؤال 4",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 1,
  },
  {
    id: "third-homework-5-q5",
    question: "السؤال 5",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 2,
  },
  {
    id: "third-homework-5-q6",
    question: "السؤال 6",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 0,
  },
  {
    id: "third-homework-5-q7",
    question: "السؤال 7",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 2,
  },
  {
    id: "third-homework-5-q8",
    question: "السؤال 8",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 1,
  },
  {
    id: "third-homework-5-q9",
    question: "السؤال 9",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 1,
  },
  {
    id: "third-homework-5-q10",
    question: "السؤال 10",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 0,
  },
  {
    id: "third-homework-5-q11",
    question: "السؤال 11",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 3,
  },
  {
    id: "third-homework-5-q12",
    question: "السؤال 12",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 3,
  },
  {
    id: "third-homework-5-q13",
    question: "السؤال 13",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 2,
  },
  {
    id: "third-homework-5-q14",
    question: "السؤال 14",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 1,
  },
  {
    id: "third-homework-5-q15",
    question: "السؤال 15",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 0,
  },
  {
    id: "third-homework-5-q16",
    question: "السؤال 16",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 1,
  },
  {
    id: "third-homework-5-q17",
    question: "السؤال 17",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 1,
  },
  {
    id: "third-homework-5-q18",
    question: "السؤال 18",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 0,
  },
  {
    id: "third-homework-5-q19",
    question: "السؤال 19",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 1,
  },
  {
    id: "third-homework-5-q20",
    question: "السؤال 20",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 3,
  },
  {
    id: "third-homework-5-q21",
    question: "السؤال 21",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 1,
  },
  {
    id: "third-homework-5-q22",
    question: "السؤال 22",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 0,
  },
  {
    id: "third-homework-5-q23",
    question: "السؤال 23",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 0,
  },
  {
    id: "third-homework-5-q24",
    question: "السؤال 24",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 2,
  },
  {
    id: "third-homework-5-q25",
    question: "السؤال 25",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 1,
  },
  {
    id: "third-homework-5-q26",
    question: "السؤال 26",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 0,
  },
  {
    id: "third-homework-5-q27",
    question: "السؤال 27",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 0,
  },
  {
    id: "third-homework-5-q28",
    question: "السؤال 28",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 1,
  },
  {
    id: "third-homework-5-q29",
    question: "السؤال 29",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 2,
  },
  {
    id: "third-homework-5-q30",
    question: "السؤال 30",
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: 0,
  },
];

/* =========================================================
   واجب المحاضرة السادسة - تالتة ثانوي
========================================================= */

const SIXTH_HOMEWORK_SOURCE =
  homeworkData?.[
    "third-homework-6"
  ] || null;

const SIXTH_HOMEWORK =
  SIXTH_HOMEWORK_SOURCE
    ? {
        ...SIXTH_HOMEWORK_SOURCE,

        id:
          SIXTH_HOMEWORK_SOURCE.id ||
          "third-homework-6",

        title:
          SIXTH_HOMEWORK_SOURCE.title ||
          "واجب المحاضرة السادسة",

        grade:
          SIXTH_HOMEWORK_SOURCE.grade ||
          "الثالث الثانوي",

        studentType: "center",

        centerOnly: true,

        videoId:
          SIXTH_HOMEWORK_SOURCE.videoId ||
          "g4oIr06pQjI",

        questions:
          Array.isArray(
            SIXTH_HOMEWORK_SOURCE.questions
          )
            ? SIXTH_HOMEWORK_SOURCE.questions
            : [],
      }
    : null;

/* =========================================================
   واجب المحاضرة السابعة - إن وأخواتها
   احتياطيًا: تُستخدم هذه البيانات إذا لم يُضف الواجب إلى homeworkData.js
========================================================= */

const SEVENTH_HOMEWORK_SOURCE =
  homeworkData?.["third-center-homework-7"] || null;

const SEVENTH_HOMEWORK_ANSWERS = [
  // النحو: 33 سؤالًا
  0, 0, 0, 2, 3, 3, 2, 0, 1, 3, 2,
  1, 3, 1, 3, 0, 2, 3, 3, 3, 3, 2,
  2, 1, 0, 0, 1, 2, 2, 1, 0, 3, 3,
];

const SEVENTH_HOMEWORK_TEXT1_ANSWERS = [
  2, 2, 1, 2, 2, 2, null, 2,
];

const SEVENTH_HOMEWORK_TEXT2_ANSWERS = [
  2, 3, null, 2, 0, 3, 2, 2,
];

const SEVENTH_HOMEWORK_TEXT3_ANSWERS = [
  1, 0, 0, 1, 3, 3, 0, 1, 3,
];

const SEVENTH_HOMEWORK_FALLBACK_QUESTIONS = [
  ...SEVENTH_HOMEWORK_ANSWERS.map((answer, index) => ({
    id: `third-center-homework-7-nahw-q${index + 1}`,
    number: index + 1,
    type: "choice",
    question: `السؤال ${index + 1}`,
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: answer,
  })),
  ...SEVENTH_HOMEWORK_TEXT1_ANSWERS.map((answer, index) => ({
    id: `third-center-homework-7-text1-q${index + 1}`,
    number: index + 1,
    type: "choice",
    question: `السؤال ${SEVENTH_HOMEWORK_ANSWERS.length + index + 1}`,
    options: ["أ", "ب", "ج", "د"],
    cancelled: answer === null,
    correctAnswer: answer,
  })),
  ...SEVENTH_HOMEWORK_TEXT2_ANSWERS.map((answer, index) => ({
    id: `third-center-homework-7-text2-q${index + 1}`,
    number: index + 1,
    type: "choice",
    question: `السؤال ${SEVENTH_HOMEWORK_ANSWERS.length + SEVENTH_HOMEWORK_TEXT1_ANSWERS.length + index + 1}`,
    options: ["أ", "ب", "ج", "د"],
    cancelled: answer === null,
    correctAnswer: answer,
  })),
  ...SEVENTH_HOMEWORK_TEXT3_ANSWERS.map((answer, index) => ({
    id: `third-center-homework-7-text3-q${index + 1}`,
    number: index + 1,
    type: "choice",
    question: `السؤال ${SEVENTH_HOMEWORK_ANSWERS.length + SEVENTH_HOMEWORK_TEXT1_ANSWERS.length + SEVENTH_HOMEWORK_TEXT2_ANSWERS.length + index + 1}`,
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: answer,
  })),
];

const SEVENTH_HOMEWORK = {
  ...(SEVENTH_HOMEWORK_SOURCE || {}),
  id: "third-center-homework-7",
  title: "واجب المحاضرة السابعة إن وأخواتها",
  grade: "الثالث الثانوي",
  studentType: "center",
  centerOnly: true,
  videoId: "6qkp2Rfh3vk",
  questions: (
    Array.isArray(SEVENTH_HOMEWORK_SOURCE?.questions)
      ? SEVENTH_HOMEWORK_SOURCE.questions
      : SEVENTH_HOMEWORK_FALLBACK_QUESTIONS
  ).map((question, index) => ({
    ...question,
    number: index + 1,
    question: `السؤال ${index + 1}`,
    options: Array.isArray(question?.options)
      ? question.options
      : ["أ", "ب", "ج", "د"],
  })),
};

/* =========================================================
   واجب المحاضرة الثامنة - تالتة ثانوي سنتر
   لا النافية للجنس والضمائر والجمل
========================================================= */

const THIRD_CENTER_HOMEWORK_8_SOURCE =
  homeworkData?.["third-center-homework-8"] || null;

const THIRD_CENTER_HOMEWORK_8 =
  THIRD_CENTER_HOMEWORK_8_SOURCE
    ? {
        ...THIRD_CENTER_HOMEWORK_8_SOURCE,
        id: "third-center-homework-8",
        title: "واجب المحاضرة الثامنه لا النافية للجنس والضمائر والجمل",
        grade: "الثالث الثانوي",
        studentType: "center",
        centerOnly: true,
        videoId: "m4cUYvq57BU",
        videoTitle: "فيديو شرح واجب المحاضرة الثامنه لا النافية للجنس والضمائر والجمل",
        // ترتيب عرض أسئلة واجب المحاضرة الثامنة بالتسلسل من 1 إلى 53،
        // مع الحفاظ على نصوص الأسئلة وترتيبها كما أرسلها المستخدم.
        questions: Array.isArray(THIRD_CENTER_HOMEWORK_8_SOURCE.questions)
          ? THIRD_CENTER_HOMEWORK_8_SOURCE.questions.map((question, index) => ({
              ...question,
              number: index + 1,
              questionNumber: index + 1,
            }))
          : [],
      }
    : null;

/* =========================================================
   بيانات الواجبات
========================================================= */


const FIRST_CENTER_ISTIARA_HOMEWORK = {
  ...(homeworkData?.["first-center-lesson-istiara-homework-video"] || {}),
  id: "first-center-lesson-istiara-homework-video",
  title: "واجب درس الاستعارة",
  grade: "الأول الثانوي",
  studentType: "center",
  centerOnly: true,
  videoOnly: true,
  videoId: "6p-4jC9D-Es",
  questions: [],
};

const THIRD_CENTER_DIWAN_HOMEWORK_SOURCE =
  homeworkData?.["third-center-diwan-homework"] || null;

const THIRD_CENTER_DIWAN_HOMEWORK = THIRD_CENTER_DIWAN_HOMEWORK_SOURCE
  ? {
      ...THIRD_CENTER_DIWAN_HOMEWORK_SOURCE,
      id: "third-center-diwan-homework",
      title: "تسليم واجب المحاضرة التاسعة (أدب مدرسة الديوان)",
      grade: "الثالث الثانوي",
      studentType: "center",
      centerOnly: true,
      videoId: "54lUQe-nk3E",
      videoTitle: "فيديو واجب أدب مدرسة الديوان",
      questions: Array.isArray(THIRD_CENTER_DIWAN_HOMEWORK_SOURCE.questions)
        ? THIRD_CENTER_DIWAN_HOMEWORK_SOURCE.questions
        : [],
    }
  : null;

/* =========================================================
   فيديو واجب محاضرة القراءة والنصوص - تالتة ثانوي سنتر
   فيديو فقط: يفتح مباشرة بدون تسليم واجب قبله
========================================================= */

const THIRD_CENTER_READING_TEXTS_VIDEO_ONLY = {
  id: "third-center-reading-texts-video-only",

  title: "فيديو واجب محاضرة القراءة والنصوص",

  grade: "الثالث الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "eg4xMgPwzUw",

  questions: [],
};

/* =========================================================
   فيديو حل واجب نص أثر الكلمة وحفظ اللسان - تانية ثانوي سنتر
   فيديو فقط
========================================================= */

const SECOND_CENTER_ATHAR_KALIMA_VIDEO_ONLY = {
  id: "second-center-athar-kalima-video-only",

  title: "فيديو حل واجب نص أثر الكلمة وحفظ اللسان",

  grade: "الثاني الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "59gUB9ybko8",

  questions: [],
};

/* =========================================================
   واجب المحاضرة العاشرة (اسم الفاعل وصيغة المبالغة) - تالتة ثانوي سنتر
   لازم الطالب يسلم الواجب أولًا، وبعد التسليم يفتح فيديو الواجب
========================================================= */

const THIRD_CENTER_LECTURE_10_PART_1_ANSWERS = [1, 1, 2, 2, 3, 2, 0, 0, 2, 0, 3, 1, 3, 2, 1, 2, 3, 1, 0, 2, 2, 0, 2, 1, 1, 2, 1, 0, 0, 3];

const THIRD_CENTER_LECTURE_10_PART_2_ANSWERS = [1, 1, 1, 3, 2, 1, 0, 0, 1, 2, 2, 0, 3, 0, 0, 1, 3, 2, 0, 1, 3, 1, 1, 2, 1, 0, 1, 1, 0, 1, 2, 1, 0, 2, 2, 0];

const THIRD_CENTER_LECTURE_10_HOMEWORK = {
  id: "third-center-lecture-10-homework",

  title: "تسليم واجب المحاضرة العاشرة (اسم الفاعل وصيغة المبالغة)",

  grade: "الثالث الثانوي",

  studentType: "center",

  centerOnly: true,

  videoId: "0kjcfazlf_8",

  videoTitle: "ڤيديو واجب المحاضرة العاشرة اسم الفاعل وصيغة المبالغة",

  questions: [
    ...THIRD_CENTER_LECTURE_10_PART_1_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-10-homework-q${index + 1}`,
      number: index + 1,
      type: "choice",
      question: `السؤال ${index + 1} - اختر الإجابة من كتابك`,
      options: ["أ", "ب", "ج", "د"],
      correctAnswer: answer,
    })),
    ...THIRD_CENTER_LECTURE_10_PART_2_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-10-homework-q${index + 31}`,
      number: index + 31,
      type: "choice",
      question: `تدريبات على صيغة المبالغة - السؤال ${index + 1} - اختر الإجابة من كتابك`,
      options: ["أ", "ب", "ج", "د"],
      correctAnswer: answer,
    })),
  ],
};

/* =========================================================
   واجب درس المحسنات البديعية وصيغة المبالغة - أولى ثانوي سنتر
   فيديو فقط
========================================================= */

const FIRST_CENTER_BADI_MUBALAGHA_VIDEO_ONLY = {
  id: "first-center-badi-mubalagha-video-only",

  title: "واجب درس المحسنات البديعية وصيغة المبالغة",

  grade: "الأول الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "lpwmKculoGU",

  questions: [],
};

/* =========================================================
   واجب الإيجاز والإطناب المحاضرة الحادية عشرة - تانية ثانوي سنتر
   فيديو فقط
========================================================= */

const SECOND_CENTER_LECTURE_11_VIDEO_ONLY = {
  id: "second-center-lecture-11-video-only",

  title: "واجب الإيجاز والإطناب المحاضرة الحادية عشرة",

  grade: "الثاني الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "kuFBKE0heP0",

  questions: [],
};

/* =========================================================
   واجب المحاضرة الحادية عشر (اسم المفعول) - تالتة ثانوي سنتر
   لازم الطالب يسلم الواجب أولًا، وبعد التسليم يفتح فيديو الواجب
========================================================= */

const THIRD_CENTER_LECTURE_11_ANSWERS = [2, 1, 2, 2, 1, 3, 1, 2, 0, 3, 0, 3, 3, 2, 1, 3, 1, 1, 1, 3, 3, 3, 1, 2, 1, 1, 0, 1, 3, 3, 0, 1];

const THIRD_CENTER_LECTURE_11_HOMEWORK = {
  id: "third-center-lecture-11-homework",

  title: "تسليم واجب المحاضرة الحادية عشر (اسم المفعول)",

  grade: "الثالث الثانوي",

  studentType: "center",

  centerOnly: true,

  videoId: "yN4HIAmyAP0",

  videoTitle: "ڤيديو واجب المحاضرة الحادية عشر اسم المفعول",

  questions: THIRD_CENTER_LECTURE_11_ANSWERS.map((answer, index) => ({
    id: `third-center-lecture-11-homework-q${index + 1}`,
    number: index + 1,
    type: "choice",
    question: `السؤال ${index + 1} - اختر الإجابة من كتابك`,
    options: ["أ", "ب", "ج", "د"],
    correctAnswer: answer,
  })),
};

/* =========================================================
   واجب المحاضرة الثانية عشرة درس النعت - تانية ثانوي سنتر
   فيديو فقط
========================================================= */

const SECOND_CENTER_LECTURE_12_VIDEO_ONLY = {
  id: "second-center-lecture-12-video-only",

  title: "واجب المحاضرة الثانية عشرة درس النعت",

  grade: "الثاني الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "lko4lZZvejw",

  questions: [],
};

/* =========================================================
   واجب المحاضرة الثانية عشر (المصادر + اسم المرة + اسم الهيئة) - تالتة ثانوي سنتر
   ثلاثة أجزاء: الواجب، تدريبات على المصادر، المحاضرة الخامسة عشر (نهاية الثانية)
   الأسئلة الملغية = null
   لازم الطالب يسلم الواجب أولًا، وبعد التسليم يفتح فيديو الواجب
========================================================= */

const THIRD_CENTER_LECTURE_12_PART_1_ANSWERS = [0, 1, 2, 3, 2, 1, 2, 2, 0, 1, 2, 0, 1, 1, 3, 1, 2, 2, 2, 2, 1, 2, 2, 1, 0, 2, 1, null, 3, 2, 0, 3];

const THIRD_CENTER_LECTURE_12_PART_2_ANSWERS = [0, 0, 1, 0, 2, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 2, 2, 1, 0, 0, 1, 3, 0, 3, 3, 0, 2, 2, 2, 0, 0];

const THIRD_CENTER_LECTURE_12_PART_3_ANSWERS = [0, 2, 3, 3, 3, 3, 0, 2, 2, 3, 1, 2, 3, 1, null, 2, 2, 1, 3, 2, 0, 0, 3, 1, 1, 3, 3, 3, 3, 3, 3, 3, 0, 2, 2, 3, 2];

const THIRD_CENTER_LECTURE_12_HOMEWORK = {
  id: "third-center-lecture-12-homework",

  title: "تسليم واجب المحاضرة الثانية عشر (المصادر + اسم المرة + اسم الهيئة)",

  grade: "الثالث الثانوي",

  studentType: "center",

  centerOnly: true,

  videoId: "z5YBVZiHEPM",

  videoTitle: "واجب المصادر واسم المرة واسم الهيئة",

  questions: [
    ...THIRD_CENTER_LECTURE_12_PART_1_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-12-homework-p1-q${index + 1}`,
      number: index + 1,
      type: "choice",
      question: `السؤال ${index + 1} - اختر الإجابة من كتابك`,
      options: ["أ", "ب", "ج", "د"],
      cancelled: answer === null,
      correctAnswer: answer,
    })),
    ...THIRD_CENTER_LECTURE_12_PART_2_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-12-homework-p2-q${index + 1}`,
      number: THIRD_CENTER_LECTURE_12_PART_1_ANSWERS.length + index + 1,
      type: "choice",
      question: `تدريبات على المصادر - السؤال ${index + 1} - اختر الإجابة من كتابك`,
      options: ["أ", "ب", "ج", "د"],
      cancelled: answer === null,
      correctAnswer: answer,
    })),
    ...THIRD_CENTER_LECTURE_12_PART_3_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-12-homework-p3-q${index + 1}`,
      number:
        THIRD_CENTER_LECTURE_12_PART_1_ANSWERS.length +
        THIRD_CENTER_LECTURE_12_PART_2_ANSWERS.length +
        index +
        1,
      type: "choice",
      question: `المحاضرة الخامسة عشر (نهاية الثانية) - السؤال ${index + 1} - اختر الإجابة من كتابك`,
      options: ["أ", "ب", "ج", "د"],
      cancelled: answer === null,
      correctAnswer: answer,
    })),
  ],
};

/* =========================================================
   فيديو واجب اسم المفعول - أولى ثانوي سنتر
   فيديو فقط
========================================================= */

const FIRST_CENTER_ISM_MAFOOL_VIDEO_ONLY = {
  id: "first-center-ism-mafool-video-only",

  title: "فيديو واجب اسم المفعول",

  grade: "الأول الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "qpNq9SN03GY",

  questions: [],
};

/* =========================================================
   فيديو واجب المحاضرة الثالثة عشرة البدل وقصة عودة الروح - تانية ثانوي سنتر
   فيديو فقط
========================================================= */

const SECOND_CENTER_LECTURE_13_VIDEO_ONLY = {
  id: "second-center-lecture-13-video-only",

  title: "فيديو واجب المحاضرة الثالثة عشرة البدل وقصة عودة الروح",

  grade: "الثاني الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "Uybp9z2_Ge8",

  questions: [],
};

/* =========================================================
   واجب المحاضرة الأولى مكثف الأدب كامل + امتحان بالمواصفات الجديدة - أولى ثانوي سنتر
   فيديو فقط
========================================================= */

const FIRST_CENTER_LECTURE_1_MUKATHAF_VIDEO_ONLY = {
  id: "first-center-lecture-1-mukathaf-video-only",

  title: "واجب المحاضرة الأولى مكثف الأدب كامل + امتحان بالمواصفات الجديدة",

  grade: "الأول الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "zBDHvFA_5JI",

  questions: [],
};

/* =========================================================
   واجب المحاضرة الثالثة عشر - تالتة ثانوي سنتر
   (اسم الزمان والمكان واسم الآلة + الفصل السابع والثامن قصة + بناء الأفعال للمجهول + الاسم الممدود)
   لازم الطالب يسلم الواجب أولًا، وبعد التسليم يفتح فيديو الواجب
========================================================= */

const THIRD_CENTER_LECTURE_13_PART_1_ANSWERS = [0, 1, 2, 1, 1, 2, 3, 2, 1, 0, 2, 0, 1, 2, 1, 2, 3, 3, 0, 2, 2, 2, 3, 2, 0, 2, 2, 1, 2, 2, 0, 3];

const THIRD_CENTER_LECTURE_13_STORY_7_ANSWERS = [
  "التنوع",
  "لأنه يعلم أن أخاه الأزهري قد حفظها وفهمها فأصبح عالما وظفر بهذه المكانة الممتازة في نفس أبويه وأخوته وأهل القرية جميعا",
  "يؤكد أهمية الدراسة في الأزهر وأن ينال تقدير الأب والأم والقرية",
  "الحزن لأن كاتب المحكمة الشرعية وقف أمام الفتى الأزهري حتى لا يخطب صلاة الجمعة",
  "أنه منطقي في سرده للأحداث",
];

const THIRD_CENTER_LECTURE_13_STORY_8_ANSWERS = [
  "منطقي في سرده للأحداث",
  "كانوا يلاقون حفاوة في الريف على عكس العلماء في القاهرة",
];

const THIRD_CENTER_LECTURE_13_MAJHUL_ANSWERS = [0, 3, 3, 1, 0, 1, 3, 0, 3, 2, 2];

const THIRD_CENTER_LECTURE_13_MAMDUD_ANSWERS = [3, 3, 3, 0, 0, 0, 3, 2, 3];

const THIRD_CENTER_LECTURE_13_HOMEWORK = {
  id: "third-center-lecture-13-homework",

  title: "تسليم واجب المحاضرة الثالثة عشر (اسم الزمان والمكان واسم الآلة +الفصل السابع والفصل الثامن قصة +بناء الأفعال للمجهول +الاسم الممدود)",

  grade: "الثالث الثانوي",

  studentType: "center",

  centerOnly: true,

  videoId: "Kp_5yGSGSnk",

  videoTitle: "تسليم واجب المحاضرة الثالثة عشر (اسم الزمان والمكان واسم الآلة +الفصل السابع والفصل الثامن قصة +بناء الأفعال للمجهول +الاسم الممدود)",

  questions: [
    ...THIRD_CENTER_LECTURE_13_PART_1_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-13-homework-p1-q${index + 1}`,
      number: index + 1,
      type: "choice",
      question: `اسم الزمان والمكان واسم الآلة - السؤال ${index + 1} - اختر الإجابة من كتابك`,
      options: ["أ", "ب", "ج", "د"],
      correctAnswer: answer,
    })),
    ...THIRD_CENTER_LECTURE_13_STORY_7_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-13-homework-story7-q${index + 1}`,
      number: THIRD_CENTER_LECTURE_13_PART_1_ANSWERS.length + index + 1,
      type: "essay",
      question: `واجب القصة - الفصل السابع (الاستعداد للأزهر) - السؤال ${index + 1} - اكتب الإجابة من كتابك`,
      acceptedAnswers: [answer],
    })),
    ...THIRD_CENTER_LECTURE_13_STORY_8_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-13-homework-story8-q${index + 1}`,
      number:
        THIRD_CENTER_LECTURE_13_PART_1_ANSWERS.length +
        THIRD_CENTER_LECTURE_13_STORY_7_ANSWERS.length +
        index +
        1,
      type: "essay",
      question: `واجب القصة - الفصل الثامن (العلم بين مكانتين) - السؤال ${index + 1} - اكتب الإجابة من كتابك`,
      acceptedAnswers: [answer],
    })),
    ...THIRD_CENTER_LECTURE_13_MAJHUL_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-13-homework-majhul-q${index + 1}`,
      number:
        THIRD_CENTER_LECTURE_13_PART_1_ANSWERS.length +
        THIRD_CENTER_LECTURE_13_STORY_7_ANSWERS.length +
        THIRD_CENTER_LECTURE_13_STORY_8_ANSWERS.length +
        index +
        1,
      type: "choice",
      question: `بناء الأفعال للمجهول - السؤال ${index + 1} - اختر الإجابة من كتابك`,
      options: ["أ", "ب", "ج", "د"],
      correctAnswer: answer,
    })),
    ...THIRD_CENTER_LECTURE_13_MAMDUD_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-13-homework-mamdud-q${index + 1}`,
      number:
        THIRD_CENTER_LECTURE_13_PART_1_ANSWERS.length +
        THIRD_CENTER_LECTURE_13_STORY_7_ANSWERS.length +
        THIRD_CENTER_LECTURE_13_STORY_8_ANSWERS.length +
        THIRD_CENTER_LECTURE_13_MAJHUL_ANSWERS.length +
        index +
        1,
      type: "choice",
      question: `الاسم الممدود - السؤال ${index + 32} - اختر الإجابة من كتابك`,
      options: ["أ", "ب", "ج", "د"],
      correctAnswer: answer,
    })),
  ],
};

/* =========================================================
   واجب المحاضرة الثانية في المراجعات النهائية (البلاغة) - أولى ثانوي سنتر
   فيديو فقط
========================================================= */

const FIRST_CENTER_FINAL_REVISION_LECTURE_2_VIDEO_ONLY = {
  id: "first-center-final-revision-lecture-2-video-only",

  title: "واجب المحاضرة الثانية في المراجعات النهائية البلاغة",

  grade: "الأول الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "S6JGgNIi2sQ",

  questions: [],
};

/* =========================================================
   فيديو واجب القراءة والنصوص وقصة الأرض وقصة كفاح طيبة والعطف - تانية ثانوي سنتر
   فيديو فقط (جزءان)
========================================================= */

const SECOND_CENTER_READING_TEXTS_VIDEO_ONLY_1 = {
  id: "second-center-reading-texts-video-only-1",

  title: "فيديو واجب القراءة والنصوص وقصة الأرض وقصة كفاح طيبة والعطف",

  grade: "الثاني الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "YAMVKfeo7r0",

  questions: [],
};

const SECOND_CENTER_READING_TEXTS_VIDEO_ONLY_2 = {
  id: "second-center-reading-texts-video-only-2",

  title: "تابع فيديو واجب القراءة والنصوص وقصة الأرض وقصة كفاح طيبة والعطف",

  grade: "الثاني الثانوي",

  studentType: "center",

  centerOnly: true,

  videoOnly: true,

  videoId: "iGMSoqVAfbg",

  questions: [],
};

/* =========================================================
   واجب المحاضرة الرابعة عشرة - تالتة ثانوي سنتر
   (نهاية الوحدة الثانية: أسلوب التفضيل + الاسم المقصور والمنقوص)
   لازم الطالب يسلم الواجب أولًا، وبعد التسليم يفتح فيديو الواجب
========================================================= */

const THIRD_CENTER_LECTURE_14_PART_1_ANSWERS = [1, 1, 1, 0, 3, 3, 2, 3, 1, 3, 2, 0, 2, 3, 0, 1, 3, 3, 3, 1, 0, 0, 1, 2, 2, 2, 3, 1, 3, 1, 3, 2, 2, 1, 1, 3, 3];

const THIRD_CENTER_LECTURE_14_ESSAY_ANSWERS = [
  "فعل ماضٍ - اسم تفضيل - أسلوب تعجب",
  "الكثريات (لأنه اسم التفضيل المقترن بأل يطابق ما قبله)",
];

const THIRD_CENTER_LECTURE_14_PART_2_ANSWERS = [2, 2, 3, 3, 2, 3, 1, 2, 2, 0, 3, 0, 3, 3, 2, 3, 1, 2, 3, 3];

const THIRD_CENTER_LECTURE_14_PART_2_EXTRA_CORRECT = { 6: [3] };

const THIRD_CENTER_LECTURE_14_HOMEWORK = {
  id: "third-center-lecture-14-homework",

  title: "تسليم واجب المحاضرة الرابعة عشرة (نهاية الوحدة الثانية أسلوب التفضيل+ الاسم المقصور والمنقوص)",

  grade: "الثالث الثانوي",

  studentType: "center",

  centerOnly: true,

  videoId: "McYKYui-WE0",

  videoTitle: "ڤيديو واجب المحاضرة الرابعة عشرة (نهاية الوحدة الثانية أسلوب التفضيل+ الاسم المقصور والمنقوص)",

  questions: [
    ...THIRD_CENTER_LECTURE_14_PART_1_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-14-homework-p1-q${index + 1}`,
      number: index + 1,
      type: "choice",
      question: `أسلوب التفضيل - السؤال ${index + 1} - اختر الإجابة من كتابك`,
      options: ["أ", "ب", "ج", "د"],
      correctAnswer: answer,
    })),
    ...THIRD_CENTER_LECTURE_14_ESSAY_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-14-homework-essay-q${index + 1}`,
      number: THIRD_CENTER_LECTURE_14_PART_1_ANSWERS.length + index + 1,
      type: "essay",
      question: `أسلوب التفضيل - السؤال ${THIRD_CENTER_LECTURE_14_PART_1_ANSWERS.length + index + 1} - اكتب الإجابة من كتابك`,
      acceptedAnswers: [answer],
    })),
    ...THIRD_CENTER_LECTURE_14_PART_2_ANSWERS.map((answer, index) => ({
      id: `third-center-lecture-14-homework-p2-q${index + 1}`,
      number:
        THIRD_CENTER_LECTURE_14_PART_1_ANSWERS.length +
        THIRD_CENTER_LECTURE_14_ESSAY_ANSWERS.length +
        index +
        1,
      type: "choice",
      question: `الاسم المنقوص والاسم المقصور - السؤال ${index + 12} - اختر الإجابة من كتابك`,
      options: ["أ", "ب", "ج", "د"],
      correctAnswer: answer,
      ...(THIRD_CENTER_LECTURE_14_PART_2_EXTRA_CORRECT[index]
        ? { alsoCorrectAnswers: THIRD_CENTER_LECTURE_14_PART_2_EXTRA_CORRECT[index] }
        : {}),
    })),
  ],
};

const HOMEWORKS = [
  {
    id: "homework-1",

    title:
      "واجب المحاضرة الأولي",

    grade:
      "الثالث الثانوي",

    studentType: "center",

    videoId:
      "qa2X7xgsay0",

    questions:
      FIRST_HOMEWORK_QUESTIONS,
  },

  {
    id: "third-homework-2",

    title:
      "واجب المحاضرة الثانية",

    grade:
      "الثالث الثانوي",

    studentType: "center",

    videoId:
      "6pv2Rb6UPr4",

    questions:
      SECOND_HOMEWORK_QUESTIONS,
  },

  ...(THIRD_CENTER_HOMEWORK
    ? [
        THIRD_CENTER_HOMEWORK,
      ]
    : []),

  {
    id: "third-homework-4",

    title:
      "واجب المحاضرة الرابعة",

    grade:
      "الثالث الثانوي",

    studentType: "center",

    centerOnly: true,

    videoId:
      "yaoRGDPmF50",

    questions:
      FOURTH_HOMEWORK_QUESTIONS,
  },

  {
    id: "third-homework-5",

    title:
      "واجب المحاضرة الخامسة",

    grade:
      "الثالث الثانوي",

    studentType: "center",

    centerOnly: true,

    videoId:
      "2yjNltfldpc",

    questions:
      FIFTH_HOMEWORK_QUESTIONS,
  },

  ...(SIXTH_HOMEWORK
    ? [
        SIXTH_HOMEWORK,
      ]
    : []),

  SEVENTH_HOMEWORK,

  ...(THIRD_CENTER_HOMEWORK_8 ? [THIRD_CENTER_HOMEWORK_8] : []),

  ...(SECOND_CENTER_HOMEWORK
    ? [
        SECOND_CENTER_HOMEWORK,
      ]
    : []),

  FIRST_CENTER_VIDEO_ONLY,

  FIRST_CENTER_LECTURE_2_VIDEO_ONLY,

  FIRST_CENTER_LECTURE_3_VIDEO_ONLY,

  FIRST_CENTER_KADA_VIDEO_ONLY,

  FIRST_CENTER_ISLAMIC_LITERATURE_HOMEWORK,

  ...(THIRD_CENTER_DIWAN_HOMEWORK ? [THIRD_CENTER_DIWAN_HOMEWORK] : []),

  FIRST_CENTER_ACTIVE_PARTICIPLE_HOMEWORK,

  FIRST_CENTER_ISTIARA_HOMEWORK,

  SECOND_CENTER_VIDEO_ONLY,

  SECOND_CENTER_LECTURE_3_VIDEO_ONLY,

  SECOND_CENTER_LECTURE_4_VIDEO_ONLY,

  SECOND_CENTER_LECTURE_5_VIDEO_ONLY,

  SECOND_CENTER_LECTURE_6_VIDEO_ONLY,

  SECOND_CENTER_LECTURE_7_VIDEO_ONLY,

  SECOND_CENTER_LECTURE_8_VIDEO_ONLY,

  SECOND_CENTER_DHAWQ_AQL_VIDEO_ONLY,

  THIRD_CENTER_READING_TEXTS_VIDEO_ONLY,

  SECOND_CENTER_ATHAR_KALIMA_VIDEO_ONLY,

  THIRD_CENTER_LECTURE_10_HOMEWORK,

  FIRST_CENTER_BADI_MUBALAGHA_VIDEO_ONLY,

  SECOND_CENTER_LECTURE_11_VIDEO_ONLY,

  THIRD_CENTER_LECTURE_11_HOMEWORK,

  SECOND_CENTER_LECTURE_12_VIDEO_ONLY,

  THIRD_CENTER_LECTURE_12_HOMEWORK,

  FIRST_CENTER_ISM_MAFOOL_VIDEO_ONLY,

  SECOND_CENTER_LECTURE_13_VIDEO_ONLY,

  FIRST_CENTER_LECTURE_1_MUKATHAF_VIDEO_ONLY,

  THIRD_CENTER_LECTURE_13_HOMEWORK,

  FIRST_CENTER_FINAL_REVISION_LECTURE_2_VIDEO_ONLY,

  SECOND_CENTER_READING_TEXTS_VIDEO_ONLY_1,

  SECOND_CENTER_READING_TEXTS_VIDEO_ONLY_2,

  THIRD_CENTER_LECTURE_14_HOMEWORK,

];

/* =========================================================
   هل الطالب مسموح له؟
========================================================= */

function canStudentAccessHomework(
  student,
  homework
) {
  if (
    !student ||
    !homework
  ) {
    return false;
  }

  if (
    student.studentType !==
    "center"
  ) {
    return false;
  }

  const studentGrade =
    normalizeGrade(
      student.grade
    );

  const homeworkGrade =
    normalizeGrade(
      homework.grade
    );

  if (
    homeworkGrade &&
    studentGrade !==
      homeworkGrade
  ) {
    return false;
  }

  return true;
}

/* =========================================================
   تنظيف محاولات الواجبات القديمة
========================================================= */

function cleanCompletedHomeworkAttempts(
  attempts
) {
  const cleanedAttempts = {};

  Object.entries(
    attempts || {}
  ).forEach(
    ([homeworkId, attempt]) => {
      if (
        !attempt ||
        typeof attempt !==
          "object"
      ) {
        cleanedAttempts[
          homeworkId
        ] = attempt;

        return;
      }

      if (
        attempt.completed ===
        true
      ) {
        const oldResult =
          attempt.result &&
          typeof attempt.result ===
            "object"
            ? attempt.result
            : {};

        cleanedAttempts[
          homeworkId
        ] = {
          ...attempt,

          answers: {},

          result: {
            homeworkId:
              oldResult.homeworkId ||
              attempt.homeworkId ||
              homeworkId,

            score:
              oldResult.score ??
              0,

            totalQuestions:
              oldResult.totalQuestions ??
              0,

            percentage:
              oldResult.percentage ??
              0,

            completed: true,

            submitted: true,

            videoUnlocked: true,
          },
        };

        return;
      }

      cleanedAttempts[
        homeworkId
      ] = attempt;
    }
  );

  return cleanedAttempts;
}

/* =========================================================
   Component
========================================================= */

function Homework({
  currentStudent,
}) {
  const [
    openedSection,
    setOpenedSection,
  ] = useState(null);

  const [
    activeHomeworkId,
    setActiveHomeworkId,
  ] = useState(null);

  const [
    answers,
    setAnswers,
  ] = useState({});

  const [
    currentQuestionIndex,
    setCurrentQuestionIndex,
  ] = useState(0);

  const [
    submitted,
    setSubmitted,
  ] = useState(false);

  const [
    result,
    setResult,
  ] = useState(null);

  const [
    isLoadingAttempt,
    setIsLoadingAttempt,
  ] = useState(false);

  const [
    isLoadingDashboard,
    setIsLoadingDashboard,
  ] = useState(true);

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const [
    homeworkStatuses,
    setHomeworkStatuses,
  ] = useState({});

  const submittingRef =
    useRef(false);

  const studentUid =
    currentStudent?.uid ||
    auth.currentUser?.uid ||
    "";

  const studentGrade =
    normalizeGrade(
      currentStudent?.grade
    );

  const isAllowedStudent =
    currentStudent?.studentType ===
      "center" &&
    (
      studentGrade ===
        "الأول الثانوي" ||
      studentGrade ===
        "الثاني الثانوي" ||
      studentGrade ===
        "الثالث الثانوي"
    );

  /* =========================================================
     الواجبات المناسبة للطالب
  ========================================================= */

  const studentHomeworks =
    useMemo(() => {
      return HOMEWORKS.filter(
        (homework) =>
          canStudentAccessHomework(
            currentStudent,
            homework
          )
      );
    }, [currentStudent]);

  const activeHomework =
    useMemo(
      () =>
        studentHomeworks.find(
          (homework) =>
            homework.id ===
            activeHomeworkId
        ) || null,
      [
        activeHomeworkId,
        studentHomeworks,
      ]
    );

  /*
    تسجيل مدة مشاهدة فيديو الواجب (للداشبورد)
  */

  const [
    homeworkVideoPlayer,
    setHomeworkVideoPlayer,
  ] = useState(null);

  const [
    homeworkVideoPlaying,
    setHomeworkVideoPlaying,
  ] = useState(false);

  useVideoWatchTracking({
    player: homeworkVideoPlayer,
    isPlaying: homeworkVideoPlaying,
    studentUid,
    track:
      openedSection === "video" &&
      activeHomework
        ? {
            key: `homework__${activeHomework.id}`,
            title:
              activeHomework.videoOnly === true
                ? activeHomework.title
                : activeHomework.videoTitle ||
                  `فيديو شرح ${activeHomework.title}`,
            courseId: "center-homework",
            courseName: activeHomework.grade
              ? `واجبات السنتر - ${activeHomework.grade}`
              : "واجبات السنتر",
            lessonId: activeHomework.id,
            kind: "homework",
          }
        : null,
  });

  const questions =
    activeHomework?.questions ||
    [];

  const currentQuestion =
    questions[
      currentQuestionIndex
    ];

  const answeredQuestionsCount =
    questions.filter(
      (question) =>
        isQuestionAnswered(
          question,
          answers[
            question.id
          ]
        )
    ).length;

  const progressPercentage =
    questions.length > 0
      ? Math.round(
          (
            answeredQuestionsCount /
            questions.length
          ) * 100
        )
      : 0;

  /* =========================================================
     تحميل حالة كل الواجبات
  ========================================================= */

  useEffect(() => {
    async function loadDashboard() {
      if (
        !studentUid ||
        !isAllowedStudent
      ) {
        setIsLoadingDashboard(
          false
        );

        return;
      }

      setIsLoadingDashboard(
        true
      );

      try {
        const studentReference =
          doc(
            db,
            "students",
            studentUid
          );

        const studentSnapshot =
          await getDoc(
            studentReference
          );

        if (
          !studentSnapshot.exists()
        ) {
          return;
        }

        const studentData =
          studentSnapshot.data();

        const attempts =
          studentData.homeworkAttempts &&
          typeof studentData.homeworkAttempts ===
            "object"
            ? studentData.homeworkAttempts
            : {};

        const results =
          Array.isArray(
            studentData.homeworkResults
          )
            ? studentData.homeworkResults
            : [];

        const nextStatuses =
          {};

        studentHomeworks.forEach(
          (homework) => {
            if (
              homework.videoOnly ===
              true
            ) {
              nextStatuses[
                homework.id
              ] = {
                completed: true,

                score: 0,

                totalQuestions: 0,

                answeredCount: 0,

                videoOnly: true,
              };

              return;
            }

            const attempt =
              attempts[
                homework.id
              ];

            const savedResult =
              [...results]
                .reverse()
                .find(
                  (item) =>
                    item?.homeworkId ===
                    homework.id
                );

            const savedAnswers =
              attempt?.answers ||
              {};

            const answeredCount =
              homework.questions.filter(
                (question) =>
                  isQuestionAnswered(
                    question,
                    savedAnswers[
                      question.id
                    ]
                  )
              ).length;

            nextStatuses[
              homework.id
            ] = {
              completed:
                attempt?.completed ===
                  true ||
                savedResult?.completed ===
                  true,

              score:
                savedResult?.score ??
                attempt?.result
                  ?.score ??
                0,

              totalQuestions:
                savedResult
                  ?.totalQuestions ??
                attempt?.result
                  ?.totalQuestions ??
                homework.questions
                  .length,

              answeredCount:
                attempt?.completed ===
                  true ||
                savedResult?.completed ===
                  true
                  ? homework.questions
                      .length
                  : answeredCount,
            };
          }
        );

        setHomeworkStatuses(
          nextStatuses
        );
      } catch (error) {
        console.error(
          "Error loading homework dashboard:",
          error
        );
      } finally {
        setIsLoadingDashboard(
          false
        );
      }
    }

    loadDashboard();
  }, [
    studentUid,
    isAllowedStudent,
    studentHomeworks,
  ]);

  /* =========================================================
     تحميل الواجب المختار
  ========================================================= */

  useEffect(() => {
    async function loadHomeworkAttempt() {
      if (
        !activeHomework ||
        activeHomework.videoOnly ===
          true ||
        !studentUid ||
        !isAllowedStudent
      ) {
        return;
      }

      setIsLoadingAttempt(
        true
      );

      setAnswers({});

      setCurrentQuestionIndex(
        0
      );

      setSubmitted(false);

      setResult(null);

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

            const studentData =
              studentSnapshot.data();

            if (
              !canStudentAccessHomework(
                studentData,
                activeHomework
              )
            ) {
              throw new Error(
                "HOMEWORK_NOT_ALLOWED"
              );
            }

            const homeworkAttempts =
              studentData.homeworkAttempts &&
              typeof studentData.homeworkAttempts ===
                "object"
                ? {
                    ...studentData.homeworkAttempts,
                  }
                : {};

            const savedAttempt =
              homeworkAttempts[
                activeHomework.id
              ];

            const homeworkResults =
              Array.isArray(
                studentData.homeworkResults
              )
                ? studentData.homeworkResults
                : [];

            const savedResult =
              [...homeworkResults]
                .reverse()
                .find(
                  (
                    savedHomeworkResult
                  ) =>
                    savedHomeworkResult?.homeworkId ===
                    activeHomework.id
                );

            if (
              savedAttempt?.completed ===
                true ||
              savedResult?.completed ===
                true
            ) {
              setResult(
                savedResult ||
                  savedAttempt?.result ||
                  null
              );

              setSubmitted(
                true
              );

              setAnswers(
                savedAttempt?.answers ||
                  {}
              );

              return;
            }

            if (savedAttempt) {
              setAnswers(
                savedAttempt.answers ||
                  {}
              );

              setCurrentQuestionIndex(
                Math.min(
                  Math.max(
                    Number(
                      savedAttempt.currentQuestionIndex ||
                        0
                    ),
                    0
                  ),
                  Math.max(
                    activeHomework
                      .questions
                      .length - 1,
                    0
                  )
                )
              );

              return;
            }

            homeworkAttempts[
              activeHomework.id
            ] = {
              homeworkId:
                activeHomework.id,

              title:
                activeHomework.title,

              courseId:
                activeHomework.courseId ||
                "",

              lessonId:
                activeHomework.lessonId ||
                "",

              grade:
                activeHomework.grade ||
                "",

              started: true,

              completed: false,

              submitted: false,

              answers: {},

              currentQuestionIndex:
                0,

              startedAt:
                Timestamp.now(),

              updatedAt:
                Timestamp.now(),
            };

            transaction.update(
              studentReference,
              {
                homeworkAttempts,

                updatedAt:
                  Timestamp.now(),
              }
            );
          }
        );
      } catch (error) {
        console.error(
          "Error loading homework:",
          {
            code: error?.code,
            message:
              error?.message,
            error,
          }
        );

        if (
          error?.message !==
          "HOMEWORK_NOT_ALLOWED"
        ) {
          window.alert(
            "حدث خطأ أثناء تحميل الواجب."
          );
        }
      } finally {
        setIsLoadingAttempt(
          false
        );
      }
    }

    loadHomeworkAttempt();
  }, [
    activeHomeworkId,
    studentUid,
    isAllowedStudent,
    activeHomework,
  ]);
  /* =========================================================
     حفظ التقدم
  ========================================================= */

  async function saveAttemptProgress(
    nextAnswers,
    nextQuestionIndex
  ) {
    if (
      submittingRef.current ||
      isSubmitting ||
      !studentUid ||
      !activeHomework ||
      activeHomework.videoOnly ===
        true ||
      submitted ||
      !isAllowedStudent
    ) {
      return;
    }

    try {
      const studentReference =
        doc(
          db,
          "students",
          studentUid
        );

      await updateDoc(
        studentReference,
        {
          [`homeworkAttempts.${activeHomework.id}.answers`]:
            nextAnswers,

          [`homeworkAttempts.${activeHomework.id}.currentQuestionIndex`]:
            nextQuestionIndex,

          [`homeworkAttempts.${activeHomework.id}.updatedAt`]:
            Timestamp.now(),

          updatedAt:
            Timestamp.now(),
        }
      );
    } catch (error) {
      console.error(
        "Error saving homework progress:",
        {
          code: error?.code,
          message:
            error?.message,
          error,
        }
      );
    }
  }

  /* =========================================================
     الاختياري
  ========================================================= */

  function chooseAnswer(
    questionId,
    optionIndex
  ) {
    if (
      submitted ||
      submittingRef.current
    ) {
      return;
    }

    const question =
      questions.find(
        (item) =>
          item.id ===
          questionId
      );

    if (
      question?.cancelled ||
      isEssayQuestion(
        question
      )
    ) {
      return;
    }

    const nextAnswers = {
      ...answers,

      [questionId]:
        optionIndex,
    };

    setAnswers(
      nextAnswers
    );

    saveAttemptProgress(
      nextAnswers,
      currentQuestionIndex
    );
  }

  /* =========================================================
     المقالي
  ========================================================= */

  function writeEssayAnswer(
    questionId,
    value
  ) {
    if (
      submitted ||
      submittingRef.current
    ) {
      return;
    }

    const question =
      questions.find(
        (item) =>
          item.id ===
          questionId
      );

    if (
      !question ||
      question.cancelled ||
      !isEssayQuestion(
        question
      )
    ) {
      return;
    }

    const nextAnswers = {
      ...answers,

      [questionId]:
        value,
    };

    setAnswers(
      nextAnswers
    );
  }

  function saveEssayAnswer() {
    if (
      submitted ||
      submittingRef.current
    ) {
      return;
    }

    const nextAnswers = {
      ...answers,
    };

    saveAttemptProgress(
      nextAnswers,
      currentQuestionIndex
    );
  }

  /* =========================================================
     التنقل
  ========================================================= */

  function goToQuestion(
    questionIndex
  ) {
    if (
      submittingRef.current ||
      questionIndex < 0 ||
      questionIndex >=
        questions.length
    ) {
      return;
    }

    setCurrentQuestionIndex(
      questionIndex
    );

    saveAttemptProgress(
      answers,
      questionIndex
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function goToPreviousQuestion() {
    goToQuestion(
      currentQuestionIndex -
        1
    );
  }

  function goToNextQuestion() {
    goToQuestion(
      currentQuestionIndex +
        1
    );
  }

  function openHomework(
    homeworkId
  ) {
    if (
      submittingRef.current
    ) {
      return;
    }

    const homework =
      studentHomeworks.find(
        (item) =>
          item.id ===
          homeworkId
      );

    if (
      homework?.videoOnly ===
      true
    ) {
      openVideo(
        homeworkId
      );

      return;
    }

    setActiveHomeworkId(
      homeworkId
    );

    setOpenedSection(
      "homework"
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function openVideo(
    homeworkId
  ) {
    const homework =
      studentHomeworks.find(
        (item) =>
          item.id ===
          homeworkId
      );

    if (!homework) {
      return;
    }

    const status =
      homeworkStatuses[
        homeworkId
      ];

    if (
      homework.videoOnly !==
        true &&
      !status?.completed
    ) {
      return;
    }

    setActiveHomeworkId(
      homeworkId
    );

    setOpenedSection(
      "video"
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function goBackToHomeworkHome() {
    if (
      submittingRef.current
    ) {
      return;
    }

    setOpenedSection(null);

    setActiveHomeworkId(
      null
    );

    setAnswers({});

    setCurrentQuestionIndex(
      0
    );

    setSubmitted(false);

    setResult(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /* =========================================================
     تسليم الواجب
  ========================================================= */

  async function submitHomework() {
    if (
      submittingRef.current ||
      isSubmitting
    ) {
      return;
    }

    if (
      !activeHomework ||
      activeHomework.videoOnly ===
        true
    ) {
      return;
    }

    if (
      questions.length === 0
    ) {
      window.alert(
        "لا توجد أسئلة في الواجب."
      );

      return;
    }

    const activeQuestions =
      questions.filter(
        (question) =>
          !question.cancelled
      );

    const answeredActiveQuestions =
      activeQuestions.filter(
        (question) =>
          isQuestionAnswered(
            question,
            answers[
              question.id
            ]
          )
      ).length;

    if (
      answeredActiveQuestions <
      activeQuestions.length
    ) {
      const shouldSubmit =
        window.confirm(
          `أجبت عن ${answeredActiveQuestions} من ${activeQuestions.length} سؤالًا مطلوبًا. هل تريد تسليم الواجب؟`
        );

      if (!shouldSubmit) {
        return;
      }
    }

    submittingRef.current =
      true;

    setIsSubmitting(
      true
    );

    try {
      let score = 0;

      const essayGrades = {};

      for (const question of questions) {
        if (
          question.cancelled ||
          !isEssayQuestion(question)
        ) {
          continue;
        }

        const savedAnswer =
          answers[question.id];

        const studentAnswer =
          typeof savedAnswer === "string"
            ? savedAnswer.trim()
            : "";

        essayGrades[question.id] =
          await gradeEssayWithAI(
            studentAnswer,
            question
          );
      }

      const reviewedAnswers =
        questions.map(
          (
            question,
            index
          ) => {
            const questionNumber =
              getQuestionDisplayNumber(
                question,
                index
              );

            if (
              question.cancelled
            ) {
              score += 1;

              return {
                questionId:
                  question.id,

                questionNumber,

                answerType:
                  "cancelled",

                selectedOption:
                  null,

                selectedAnswer:
                  null,

                correctOption:
                  null,

                correctAnswerText:
                  null,

                isCorrect: true,

                cancelled: true,
              };
            }

            const savedAnswer =
              answers[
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
                score += 1;
              }

              return {
                questionId:
                  question.id,

                questionNumber,

                answerType:
                  "essay",

                selectedOption:
                  null,

                selectedAnswer:
                  studentAnswer ||
                  null,

                correctOption:
                  null,

                correctAnswerText:
                  Array.isArray(
                    question.acceptedAnswers
                  ) &&
                  question
                    .acceptedAnswers
                    .length > 0
                    ? question
                        .acceptedAnswers[0]
                    : null,

                isCorrect,

                cancelled: false,
              };
            }

            const selectedOption =
              savedAnswer;

            const isCorrect =
              selectedOption ===
                question.correctAnswer ||
              (Array.isArray(
                question.alsoCorrectAnswers
              ) &&
                question.alsoCorrectAnswers.includes(
                  selectedOption
                ));

            if (isCorrect) {
              score += 1;
            }

            return {
              questionId:
                question.id,

              questionNumber,

              answerType:
                "choice",

              selectedOption:
                selectedOption ??
                null,

              selectedAnswer:
                null,

              correctOption:
                question.correctAnswer,

              correctAnswerText:
                Array.isArray(
                  question.options
                ) &&
                question.options[
                  question.correctAnswer
                ] !== undefined
                  ? question.options[
                      question.correctAnswer
                    ]
                  : null,

              isCorrect,

              cancelled: false,
            };
          }
        );

      const totalQuestions =
        questions.length;

      const percentage =
        totalQuestions > 0
          ? Math.round(
              (
                score /
                totalQuestions
              ) * 100
            )
          : 0;

      const homeworkResult = {
        homeworkId:
          activeHomework.id,

        homeworkTitle:
          activeHomework.title,

        courseId:
          activeHomework.courseId ||
          "",

        lessonId:
          activeHomework.lessonId ||
          "",

        grade:
          activeHomework.grade ||
          "",

        score,

        totalQuestions,

        percentage,

        answers:
          reviewedAnswers,

        completed: true,

        submitted: true,

        videoUnlocked: true,

        submittedAt:
          Timestamp.now(),
      };

      if (!studentUid) {
        throw new Error(
          "Student UID is missing."
        );
      }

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

          const studentData =
            studentSnapshot.data();

          if (
            !canStudentAccessHomework(
              studentData,
              activeHomework
            )
          ) {
            throw new Error(
              "HOMEWORK_NOT_ALLOWED"
            );
          }

          const originalAttempts =
            studentData.homeworkAttempts &&
            typeof studentData.homeworkAttempts ===
              "object"
              ? {
                  ...studentData.homeworkAttempts,
                }
              : {};

          const homeworkAttempts =
            cleanCompletedHomeworkAttempts(
              originalAttempts
            );

          const existingAttempt =
            homeworkAttempts[
              activeHomework.id
            ];

          if (
            existingAttempt?.completed ===
            true
          ) {
            throw new Error(
              "HOMEWORK_ALREADY_COMPLETED"
            );
          }

          const homeworkResults =
            Array.isArray(
              studentData.homeworkResults
            )
              ? [
                  ...studentData.homeworkResults,
                ]
              : [];

          const existingResultIndex =
            homeworkResults.findIndex(
              (savedResult) =>
                savedResult?.homeworkId ===
                activeHomework.id
            );

          if (
            existingResultIndex >= 0
          ) {
            throw new Error(
              "HOMEWORK_ALREADY_COMPLETED"
            );
          }

          homeworkResults.push(
            homeworkResult
          );

          homeworkAttempts[
            activeHomework.id
          ] = {
            ...(existingAttempt ||
              {}),

            homeworkId:
              activeHomework.id,

            title:
              activeHomework.title,

            courseId:
              activeHomework.courseId ||
              "",

            lessonId:
              activeHomework.lessonId ||
              "",

            grade:
              activeHomework.grade ||
              "",

            started: true,

            completed: true,

            submitted: true,

            answers: {},

            currentQuestionIndex,

            videoUnlocked: true,

            completedAt:
              Timestamp.now(),

            submittedAt:
              Timestamp.now(),

            updatedAt:
              Timestamp.now(),

            result: {
              homeworkId:
                activeHomework.id,

              score,

              totalQuestions,

              percentage,

              completed: true,

              submitted: true,

              videoUnlocked: true,
            },
          };

          transaction.update(
            studentReference,
            {
              homeworkResults,

              homeworkAttempts,

              completedHomeworks:
                Number(
                  studentData.completedHomeworks ||
                    0
                ) + 1,

              updatedAt:
                Timestamp.now(),
            }
          );
        }
      );

      setResult(
        homeworkResult
      );

      setSubmitted(
        true
      );

      setHomeworkStatuses(
        (previous) => ({
          ...previous,

          [activeHomework.id]: {
            completed: true,

            score,

            totalQuestions,

            answeredCount:
              totalQuestions,
          },
        })
      );

      setOpenedSection(
        "homework"
      );

      window.scrollTo(
        0,
        0
      );
    } catch (error) {
      console.error(
        "Error submitting homework:",
        {
          message:
            error?.message,

          code:
            error?.code,

          name:
            error?.name,

          studentUid,

          homeworkId:
            activeHomework?.id,

          fullError:
            error,
        }
      );

      if (
        error?.message ===
        "HOMEWORK_ALREADY_COMPLETED"
      ) {
        window.alert(
          "لقد سلمت هذا الواجب من قبل."
        );
      } else if (
        error?.message ===
        "HOMEWORK_NOT_ALLOWED"
      ) {
        window.alert(
          "هذا الواجب غير متاح لهذا الحساب."
        );
      } else if (
        error?.code ===
        "permission-denied"
      ) {
        window.alert(
          "تعذر حفظ الواجب بسبب صلاحيات الحساب. برجاء التواصل مع إدارة المنصة."
        );
      } else if (
        error?.code ===
          "unavailable" ||
        error?.code ===
          "deadline-exceeded" ||
        error?.code ===
          "network-request-failed"
      ) {
        window.alert(
          "الاتصال بالإنترنت غير مستقر. إجاباتك ما زالت موجودة، حاول تسليم الواجب مرة أخرى."
        );
      } else if (
        error?.code ===
          "resource-exhausted" ||
        error?.code ===
          "failed-precondition"
      ) {
        window.alert(
          "تعذر حفظ الواجب حاليًا. برجاء المحاولة مرة أخرى، وإذا استمرت المشكلة تواصل مع إدارة المنصة."
        );
      } else if (
        error?.code ===
        "aborted"
      ) {
        window.alert(
          "حدث تعارض بسيط أثناء حفظ الواجب. حاول الضغط على تسليم الواجب مرة أخرى."
        );
      } else {
        window.alert(
          "حدث خطأ أثناء تسليم الواجب. حاول مرة أخرى، وإذا استمرت المشكلة تواصل مع إدارة المنصة."
        );
      }
    } finally {
      submittingRef.current =
        false;

      setIsSubmitting(
        false
      );
    }
  }

  /* =========================================================
     غير مسموح
  ========================================================= */

  if (!isAllowedStudent) {
    return (
      <section className="homework-page">
        <div className="homework-locked-page">
          <FaLock />

          <h2>
            المحتوى غير متاح
          </h2>

          <p>
            تسليم الواجب متاح
            لطلاب السنتر فقط.
          </p>
        </div>
      </section>
    );
  }

  /* =========================================================
     الصفحة الرئيسية للواجبات
  ========================================================= */

  if (
    openedSection === null
  ) {
    if (
      isLoadingDashboard
    ) {
      return (
        <section className="homework-page">
          <div className="homework-empty">
            <h2>
              جاري تحميل
              الواجبات...
            </h2>
          </div>
        </section>
      );
    }

    if (
      studentHomeworks.length ===
      0
    ) {
      return (
        <section className="homework-page">
          <div className="homework-empty">
            <h2>
              لا توجد واجبات
              متاحة حاليًا.
            </h2>
          </div>
        </section>
      );
    }

    return (
      <section className="homework-page homework-dashboard">
        <div className="homework-dashboard-heading">
          <h1>
            تسليم الواجب
          </h1>

          <p>
            اختر الواجب أو الفيديو
            المتاح لك.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gap: "20px",
          }}
        >
          {studentHomeworks.map(
            (homework) => {
              if (
                homework.videoOnly ===
                true
              ) {
                return (
                  <div
                    key={
                      homework.id
                    }
                  >
                    <button
                      type="button"
                      className="homework-video-card unlocked"
                      onClick={() =>
                        openVideo(
                          homework.id
                        )
                      }
                    >
                      <div className="homework-video-card-icon">
                        <FaPlay />
                      </div>

                      <div className="homework-video-card-content">
                        <h3>
                          {
                            homework.title
                          }
                        </h3>

                        <p>
                          الفيديو متاح
                          مباشرة — اضغط
                          للمشاهدة
                        </p>
                      </div>

                      <div className="homework-video-card-status">
                        مشاهدة
                      </div>
                    </button>
                  </div>
                );
              }

              const status =
                homeworkStatuses[
                  homework.id
                ] || {};

              const homeworkCompleted =
                status.completed ===
                true;

              const answeredCount =
                status.answeredCount ||
                0;

              const homeworkProgress =
                homework.questions
                  .length > 0
                  ? Math.round(
                      (
                        answeredCount /
                        homework
                          .questions
                          .length
                      ) * 100
                    )
                  : 0;

              return (
                <div
                  key={
                    homework.id
                  }
                >
                  <button
                    type="button"
                    className={`homework-main-card ${
                      homeworkCompleted
                        ? "completed"
                        : ""
                    }`}
                    onClick={() =>
                      openHomework(
                        homework.id
                      )
                    }
                  >
                    <div className="homework-main-card-icon">
                      <FaClipboardCheck />
                    </div>

                    <div className="homework-main-card-content">
                      <span className="homework-main-card-label">
                        واجب
                      </span>

                      <h2>
                        {
                          homework.title
                        }
                      </h2>

                      <p>
                        {homeworkCompleted
                          ? `تم تسليم الواجب — نتيجتك ${status.score ?? 0} من ${status.totalQuestions ?? homework.questions.length}`
                          : answeredCount >
                              0
                            ? `تم حل ${answeredCount} من ${homework.questions.length} — اضغط للاستكمال`
                            : `${homework.questions.length} سؤالًا — اضغط لبدء حل الواجب`}
                      </p>

                      {!homeworkCompleted && (
                        <div className="homework-card-progress">
                          <div
                            className="homework-card-progress-fill"
                            style={{
                              width: `${homeworkProgress}%`,
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="homework-main-card-arrow">
                      {homeworkCompleted ? (
                        <FaCheckCircle />
                      ) : (
                        <FaChevronLeft />
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    className={`homework-video-card ${
                      homeworkCompleted
                        ? "unlocked"
                        : "locked"
                    }`}
                    onClick={() =>
                      openVideo(
                        homework.id
                      )
                    }
                  >
                    <div className="homework-video-card-icon">
                      {homeworkCompleted ? (
                        <FaPlay />
                      ) : (
                        <FaLock />
                      )}
                    </div>

                    <div className="homework-video-card-content">
                      <h3>
                        {homework.videoTitle || `فيديو شرح ${homework.title}`}
                      </h3>

                      <p>
                        {homeworkCompleted
                          ? "الفيديو متاح الآن — اضغط للمشاهدة"
                          : `يتم فتح الفيديو بعد تسليم ${homework.title}`}
                      </p>
                    </div>

                    <div className="homework-video-card-status">
                      {homeworkCompleted
                        ? "مشاهدة"
                        : "مغلق"}
                    </div>
                  </button>
                </div>
              );
            }
          )}
        </div>
      </section>
    );
  }

  /* =========================================================
     تحميل الواجب
  ========================================================= */

  if (
    isLoadingAttempt
  ) {
    return (
      <section className="homework-page">
        <div className="homework-empty">
          <h2>
            جاري تحميل الواجب...
          </h2>
        </div>
      </section>
    );
  }

  /* =========================================================
     الفيديو
  ========================================================= */

  if (
    openedSection ===
    "video"
  ) {
    if (
      !activeHomework ||
      (
        activeHomework.videoOnly !==
          true &&
        !submitted
      )
    ) {
      return (
        <section className="homework-page">
          <button
            type="button"
            className="homework-back-dashboard-btn"
            onClick={
              goBackToHomeworkHome
            }
          >
            <FaArrowRight />
            رجوع
          </button>

          <div className="homework-video-locked">
            <FaLock />

            <h3>
              فيديو شرح الواجب
            </h3>

            <p>
              لازم تسلم الواجب قبل
              مشاهدة الفيديو.
            </p>
          </div>
        </section>
      );
    }

    return (
      <section className="homework-page">
        <button
          type="button"
          className="homework-back-dashboard-btn"
          onClick={
            goBackToHomeworkHome
          }
        >
          <FaArrowRight />
          رجوع
        </button>

        <section className="homework-video-section">
          <div className="homework-video-status">
            <FaPlay />

            <div>
              <h2>
                {activeHomework.videoOnly ===
                true
                  ? activeHomework.title
                  : activeHomework.videoTitle || `فيديو شرح ${activeHomework.title}`}
              </h2>

              <p>
                {activeHomework.videoOnly ===
                true
                  ? "الفيديو متاح للمشاهدة مباشرة."
                  : "الواجب تم تسليمه، والفيديو متاح للمشاهدة."}
              </p>
            </div>
          </div>

          <div className="homework-video-wrapper">
            <YouTube
              videoId={
                activeHomework.videoId
              }
              opts={{
                width: "100%",
                height: "100%",

                playerVars: {
                  controls: 1,
                  rel: 0,
                  modestbranding: 1,
                  playsinline: 1,
                },
              }}
              style={{
                width: "100%",
                height: "100%",
              }}
              iframeClassName="homework-youtube-player"
              onReady={(event) => {
                setHomeworkVideoPlayer(event.target);
                setHomeworkVideoPlaying(false);
              }}
              onStateChange={(event) =>
                setHomeworkVideoPlaying(event.data === 1)
              }
            />
          </div>
        </section>
      </section>
    );
  }

  /* =========================================================
     النتيجة
  ========================================================= */

  if (
    openedSection ===
      "homework" &&
    submitted &&
    result &&
    activeHomework
  ) {
    return (
      <section className="homework-page">
        <button
          type="button"
          className="homework-back-dashboard-btn"
          onClick={
            goBackToHomeworkHome
          }
        >
          <FaArrowRight />
          رجوع للواجبات
        </button>

        <div className="homework-result-card">
          <FaClipboardCheck />

          <h1>
            نتيجة الواجب
          </h1>

          <h2>
            {
              activeHomework.title
            }
          </h2>

          <strong>
            {result.score} من{" "}
            {
              result.totalQuestions
            }
          </strong>

          <span>
            {
              result.percentage
            }
            %
          </span>
        </div>

        <div className="homework-review-list">
          <h2>
            مراجعة إجاباتك
          </h2>

          {Array.isArray(
            result.answers
          ) &&
            result.answers.map(
              (answer) => (
                <article
                  className={`homework-review-item ${
                    answer.cancelled
                      ? "cancelled"
                      : answer.isCorrect
                        ? "correct"
                        : "wrong"
                  }`}
                  key={
                    answer.questionId
                  }
                >
                  <div>
                    {answer.isCorrect ? (
                      <FaCheckCircle />
                    ) : (
                      <FaTimesCircle />
                    )}
                  </div>

                  <div>
                    <h3>
                      السؤال{" "}
                      {
                        answer.questionNumber
                      }
                    </h3>

                    <p>
                      {answer.cancelled
                        ? "السؤال ملغي — تم احتسابه صحيحًا."
                        : answer.isCorrect
                          ? "إجابتك صحيحة"
                          : "إجابتك غير صحيحة"}
                    </p>
                  </div>
                </article>
              )
            )}
        </div>
      </section>
    );
  }

  /* =========================================================
     حل الواجب
  ========================================================= */

  if (!activeHomework) {
    return null;
  }

  return (
    <section className="homework-page">
      <button
        type="button"
        className="homework-back-dashboard-btn"
        onClick={
          goBackToHomeworkHome
        }
        disabled={
          isSubmitting
        }
      >
        <FaArrowRight />
        رجوع للواجبات
      </button>

      <div className="homework-header">
        <FaClipboardCheck />

        <div>
          <h1>
            {
              activeHomework.title
            }
          </h1>

          <p>
            أجب عن الأسئلة ثم سلم
            الواجب. بعد التسليم سيتم
            فتح فيديو الشرح.
          </p>
        </div>
      </div>

      <div className="homework-progress-card">
        <div className="homework-progress-info">
          <strong>
            السؤال{" "}
            {currentQuestionIndex +
              1}{" "}
            من {questions.length}
          </strong>

          <span>
            تم حل{" "}
            {
              answeredQuestionsCount
            }{" "}
            من {questions.length}
          </span>
        </div>

        <div className="homework-progress-bar">
          <div
            className="homework-progress-fill"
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

      <div className="homework-question-numbers">
        {questions.map(
          (
            question,
            index
          ) => {
            const isCurrent =
              index ===
              currentQuestionIndex;

            const isAnswered =
              isQuestionAnswered(
                question,
                answers[
                  question.id
                ]
              );

            return (
              <button
                type="button"
                key={
                  question.id
                }
                disabled={
                  isSubmitting
                }
                className={`homework-number-btn ${
                  isCurrent
                    ? "current"
                    : ""
                } ${
                  isAnswered
                    ? "answered"
                    : ""
                } ${
                  question.cancelled
                    ? "cancelled"
                    : ""
                }`}
                onClick={() =>
                  goToQuestion(
                    index
                  )
                }
              >
                {getQuestionDisplayNumber(
                  question,
                  index
                )}
              </button>
            );
          }
        )}
      </div>

      {currentQuestion && (
        <article className="homework-question-card">
          <div className="homework-question-number">
            {getQuestionDisplayNumber(
              currentQuestion,
              currentQuestionIndex
            )}
          </div>

          <h2>
            السؤال{" "}
            {getQuestionDisplayNumber(
              currentQuestion,
              currentQuestionIndex
            )}
          </h2>

          {currentQuestion.question &&
            currentQuestion.question !==
              `السؤال ${
                currentQuestionIndex +
                1
              }` && (
              <p
                style={{
                  margin:
                    "15px 0 22px",
                  lineHeight: "2",
                  fontSize: "18px",
                  fontWeight: "700",
                }}
              >
                {
                  currentQuestion.question
                }
              </p>
            )}

          {currentQuestion.cancelled ? (
            <div className="homework-cancelled-question">
              <FaCheckCircle />

              <h3>
                السؤال ملغي
              </h3>

              <p>
                لا تحتاج للإجابة على
                هذا السؤال، وسيتم
                احتسابه صحيحًا
                تلقائيًا.
              </p>
            </div>
          ) : isEssayQuestion(
              currentQuestion
            ) ? (
            <div
              style={{
                marginTop: "20px",
              }}
            >
              <textarea
                value={
                  answers[
                    currentQuestion.id
                  ] || ""
                }
                disabled={
                  isSubmitting
                }
                onChange={(event) =>
                  writeEssayAnswer(
                    currentQuestion.id,
                    event.target.value
                  )
                }
                onBlur={
                  saveEssayAnswer
                }
                placeholder="اكتب إجابتك هنا..."
                rows={6}
                style={{
                  width: "100%",
                  minHeight: "150px",
                  resize: "vertical",
                  border:
                    "2px solid #eadfce",
                  borderRadius:
                    "16px",
                  padding:
                    "16px 18px",
                  fontFamily:
                    "inherit",
                  fontSize: "17px",
                  lineHeight: "1.9",
                  outline: "none",
                  background:
                    "#fffdf9",
                  color:
                    "#4a2f1f",
                  boxSizing:
                    "border-box",
                }}
              />

              <p
                style={{
                  marginTop: "10px",
                  opacity: "0.7",
                  fontSize: "14px",
                }}
              >
                اكتب الإجابة
                بطريقتك، وسيتم
                تصحيحها عند تسليم
                الواجب.
              </p>
            </div>
          ) : (
            <div className="homework-options-list">
              {currentQuestion.options.map(
                (
                  option,
                  optionIndex
                ) => {
                  const selected =
                    answers[
                      currentQuestion.id
                    ] ===
                    optionIndex;

                  const letters = [
                    "أ",
                    "ب",
                    "ج",
                    "د",
                  ];

                  return (
                    <button
                      type="button"
                      disabled={
                        isSubmitting
                      }
                      className={`homework-option-btn ${
                        selected
                          ? "selected"
                          : ""
                      }`}
                      key={`${currentQuestion.id}-${optionIndex}`}
                      onClick={() =>
                        chooseAnswer(
                          currentQuestion.id,
                          optionIndex
                        )
                      }
                    >
                      <span className="homework-option-letter">
                        {letters[
                          optionIndex
                        ] ||
                          optionIndex +
                            1}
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

      <div className="homework-navigation-buttons">
        <button
          type="button"
          className="homework-navigation-btn previous"
          disabled={
            currentQuestionIndex ===
              0 ||
            isSubmitting
          }
          onClick={
            goToPreviousQuestion
          }
        >
          <FaArrowRight />
          السؤال السابق
        </button>

        {currentQuestionIndex <
        questions.length - 1 ? (
          <button
            type="button"
            className="homework-navigation-btn next"
            disabled={
              isSubmitting
            }
            onClick={
              goToNextQuestion
            }
          >
            السؤال التالي
            <FaArrowLeft />
          </button>
        ) : (
          <button
            type="button"
            className="homework-submit-btn"
            disabled={
              isSubmitting
            }
            onClick={
              submitHomework
            }
          >
            {isSubmitting
              ? "جاري تسليم الواجب..."
              : "تسليم الواجب"}
          </button>
        )}
      </div>
    </section>
  );
}

export default Homework;