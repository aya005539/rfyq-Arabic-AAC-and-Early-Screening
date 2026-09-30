export type Answer = 'نعم' | 'لا';

export const QUESTIONS: { id: number; text: string; riskAnswer: Answer }[] = [
  { id: 1, text: "إذا أشرتِ إلى شيء ما في الغرفة، هل ينظر طفلكِ إليه؟", riskAnswer: "لا" },
  { id: 2, text: "هل تساءلتِ يوماً ما إذا كان طفلكِ يعاني من الصمم؟", riskAnswer: "نعم" },
  { id: 3, text: "هل يلعب طفلكِ ألعاب التخيل أو التظاهر؟ (مثل التظاهر بالشرب من كوب فارغ أو إطعام دمية)", riskAnswer: "لا" },
  { id: 4, text: "هل يحب طفلكِ التسلق على الأشياء؟ (مثل الأثاث أو ألعاب الحديقة)", riskAnswer: "لا" },
  { id: 5, text: "هل يقوم طفلكِ بحركات غير معتادة بأصابعه بالقرب من عينيه؟", riskAnswer: "نعم" },
  { id: 6, text: "هل يشير طفلكِ بإصبعه ليطلب شيئاً أو ليحصل على المساعدة؟", riskAnswer: "لا" },
  { id: 7, text: "هل يشير طفلكِ بإصبعه ليلفت انتباهكِ إلى شيء ممتع؟ (مثل الإشارة إلى طائر أو شاحنة)", riskAnswer: "لا" },
  { id: 8, text: "هل يهتم طفلكِ بالأطفال الآخرين؟", riskAnswer: "لا" },
  { id: 9, text: "هل يعرض عليكِ طفلكِ الأشياء بجلبها لكِ أو رفعها لكي تريها؟", riskAnswer: "لا" },
  { id: 10, text: "هل يستجيب طفلكِ عندما تنادينه باسمه؟", riskAnswer: "لا" },
  { id: 11, text: "عندما تبتسمين لطفلكِ، هل يبتسم لكِ بالمقابل؟", riskAnswer: "لا" },
  { id: 12, text: "هل ينزعج طفلكِ من الضوضاء اليومية؟ (مثل المكنسة الكهربائية أو الموسيقى العالية)", riskAnswer: "نعم" },
  { id: 13, text: "هل يمشي طفلكِ بمفرده؟", riskAnswer: "لا" },
  { id: 14, text: "هل ينظر طفلكِ في عينيكِ عندما تتحدثين معه أو تلعبين معه أو تلبسينه؟", riskAnswer: "لا" },
  { id: 15, text: "هل يحاول طفلكِ تقليد ما تفعلينه؟ (مثل التلويح بيده أو التصفيق)", riskAnswer: "لا" },
  { id: 16, text: "إذا أدرتِ رأسكِ للنظر إلى شيء ما، هل يلتفت طفلكِ ليرى ما تنظرين إليه؟", riskAnswer: "لا" },
  { id: 17, text: "هل يحاول طفلكِ جلب انتباهكِ لتشاهديه وهو يفعل شيئاً؟", riskAnswer: "لا" },
  { id: 18, text: "هل يفهم طفلكِ ما تقولينه له؟ (مثل \"ضع الحذاء في مكانه\" بدون إشارات)", riskAnswer: "لا" },
  { id: 19, text: "إذا حدث شيء جديد، هل ينظر طفلكِ إلى وجهكِ ليرى كيف تتفاعلين معه؟", riskAnswer: "لا" },
  { id: 20, text: "هل يحب طفلكِ الأنشطة الحركة العنيفة أو التأرجح؟", riskAnswer: "لا" },
];

export function isRiskAnswer(index: number, answer: Answer): boolean {
  return QUESTIONS[index]?.riskAnswer === answer;
}

export function scoreAnswers(answers: (Answer | null)[]): number {
  if (answers.length !== QUESTIONS.length || answers.some((answer) => answer !== 'نعم' && answer !== 'لا')) {
    throw new Error('يجب الإجابة عن جميع الأسئلة العشرين.');
  }
  return QUESTIONS.reduce((score, _, index) => score + Number(isRiskAnswer(index, answers[index] as Answer)), 0);
}