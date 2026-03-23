export type MathQuestion = {
  question: string;
  options: string[];
  answer: string;
};

export type Difficulty = 'easy' | 'medium' | 'hard';

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(array: string[]) {
  let currentIndex = array.length, randomIndex;
  while (currentIndex > 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }
  return array;
}

function generateOptions(correctAnswer: number, isDecimal = false): string[] {
  const options = new Set<string>();
  options.add(isDecimal ? correctAnswer.toFixed(1) : correctAnswer.toString());
  
  while (options.size < 4) {
    const offset = getRandomInt(-5, 5);
    if (offset === 0) continue;
    const wrongAnswer = correctAnswer + (isDecimal ? offset * 0.1 : offset);
    // Avoid floating point precision issues
    const formattedWrong = isDecimal ? Number(wrongAnswer).toFixed(1) : wrongAnswer.toString();
    options.add(formattedWrong);
  }
  
  return shuffle(Array.from(options));
}

export function generateQuestion(difficulty: Difficulty = 'medium'): MathQuestion {
  let types: string[];
  
  if (difficulty === 'easy') {
    types = ['addition', 'subtraction', 'simple_multiplication'];
  } else if (difficulty === 'medium') {
    types = ['algebra', 'decimals', 'percentages', 'negatives', 'orderOfOps', 'fractions'];
  } else {
    types = ['hard_algebra', 'hard_decimals', 'hard_fractions', 'hard_orderOfOps'];
  }
  
  const type = types[Math.floor(Math.random() * types.length)];

  let question = '';
  let answer = 0;
  let isDecimal = false;
  let isFraction = false;
  let fractionAnswer = '';

  switch (type) {
    // Easy
    case 'addition': {
      const a = getRandomInt(1, 20);
      const b = getRandomInt(1, 20);
      question = `${a} + ${b}`;
      answer = a + b;
      break;
    }
    case 'subtraction': {
      const a = getRandomInt(10, 30);
      const b = getRandomInt(1, a);
      question = `${a} - ${b}`;
      answer = a - b;
      break;
    }
    case 'simple_multiplication': {
      const a = getRandomInt(2, 9);
      const b = getRandomInt(2, 9);
      question = `${a} × ${b}`;
      answer = a * b;
      break;
    }
    
    // Medium
    case 'algebra': {
      const a = getRandomInt(2, 9);
      const x = getRandomInt(2, 12);
      const b = a * x;
      question = `Solve for x: ${a}x = ${b}`;
      answer = x;
      break;
    }
    case 'decimals': {
      const d1 = getRandomInt(1, 99) / 10;
      const d2 = getRandomInt(1, 99) / 10;
      question = `${d1.toFixed(1)} + ${d2.toFixed(1)}`;
      answer = d1 + d2;
      isDecimal = true;
      break;
    }
    case 'percentages': {
      const p = getRandomInt(1, 9) * 10; // 10%, 20%, ..., 90%
      const val = getRandomInt(1, 10) * 10; // 10, 20, ..., 100
      question = `What is ${p}% of ${val}?`;
      answer = (p / 100) * val;
      break;
    }
    case 'negatives': {
      const n1 = getRandomInt(-15, -1);
      const n2 = getRandomInt(1, 15);
      question = `${n1} + ${n2}`;
      answer = n1 + n2;
      break;
    }
    case 'orderOfOps': {
      const o1 = getRandomInt(2, 9);
      const o2 = getRandomInt(2, 9);
      const o3 = getRandomInt(2, 9);
      question = `${o1} + ${o2} × ${o3}`;
      answer = o1 + o2 * o3;
      break;
    }
    case 'fractions': {
      const denom = getRandomInt(2, 5) * 2; // 4, 6, 8, 10
      const num1 = getRandomInt(1, denom - 1);
      const num2 = getRandomInt(1, denom - 1);
      question = `${num1}/${denom} + ${num2}/${denom}`;
      const sumNum = num1 + num2;
      if (sumNum % denom === 0) {
        answer = sumNum / denom;
      } else {
        isFraction = true;
        fractionAnswer = `${sumNum}/${denom}`;
      }
      break;
    }

    // Hard
    case 'hard_algebra': {
      const a = getRandomInt(2, 9);
      const x = getRandomInt(2, 15);
      const c = getRandomInt(1, 20);
      const b = (a * x) + c;
      question = `Solve for x: ${a}x + ${c} = ${b}`;
      answer = x;
      break;
    }
    case 'hard_decimals': {
      const d1 = getRandomInt(10, 99) / 10;
      const d2 = getRandomInt(10, 99) / 10;
      question = `${d1.toFixed(1)} × ${d2.toFixed(1)}`;
      answer = Number((d1 * d2).toFixed(2));
      isDecimal = true;
      break;
    }
    case 'hard_fractions': {
      const denom1 = getRandomInt(2, 5);
      const denom2 = getRandomInt(2, 5);
      const num1 = getRandomInt(1, denom1 - 1);
      const num2 = getRandomInt(1, denom2 - 1);
      question = `${num1}/${denom1} × ${num2}/${denom2}`;
      const finalNum = num1 * num2;
      const finalDenom = denom1 * denom2;
      isFraction = true;
      fractionAnswer = `${finalNum}/${finalDenom}`;
      break;
    }
    case 'hard_orderOfOps': {
      const o1 = getRandomInt(2, 9);
      const o2 = getRandomInt(2, 9);
      const o3 = getRandomInt(2, 9);
      const o4 = getRandomInt(2, 9);
      question = `${o1} × (${o2} + ${o3}) - ${o4}`;
      answer = o1 * (o2 + o3) - o4;
      break;
    }
  }

  if (isFraction) {
    const options = new Set<string>();
    options.add(fractionAnswer);
    while (options.size < 4) {
      const offset = getRandomInt(-3, 3);
      if (offset === 0) continue;
      const [n, d] = fractionAnswer.split('/').map(Number);
      const wrongNum = n + offset;
      if (wrongNum <= 0) continue;
      options.add(`${wrongNum}/${d}`);
    }
    return {
      question,
      options: shuffle(Array.from(options)),
      answer: fractionAnswer,
    };
  }

  // For hard decimals, we need special option generation
  if (isDecimal && type === 'hard_decimals') {
    const options = new Set<string>();
    options.add(answer.toFixed(2));
    while (options.size < 4) {
      const offset = getRandomInt(-5, 5);
      if (offset === 0) continue;
      const wrongAnswer = answer + (offset * 0.1);
      options.add(Number(wrongAnswer).toFixed(2));
    }
    return {
      question,
      options: shuffle(Array.from(options)),
      answer: answer.toFixed(2),
    };
  }

  return {
    question,
    options: generateOptions(answer, isDecimal),
    answer: isDecimal ? answer.toFixed(1) : answer.toString(),
  };
}
