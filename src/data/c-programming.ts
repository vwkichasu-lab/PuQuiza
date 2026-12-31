import type { KeyedQuestion } from "@/types/quiz";

export const cProgrammingQuestions: KeyedQuestion[] = [
  {
    "id": "q1",
    "text": "Which is a machine-level language?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "Python"
      },
      {
        "id": "1",
        "text": "Assembly language"
      },
      {
        "id": "2",
        "text": "Binary machine instructions"
      },
      {
        "id": "3",
        "text": "C"
      }
    ],
    "correctAnswers": [
      "2"
    ]
  },
  {
    "id": "q2",
    "text": "Which translator converts assembly language into machine code?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "Compiler"
      },
      {
        "id": "1",
        "text": "Assembler"
      },
      {
        "id": "2",
        "text": "Interpreter"
      },
      {
        "id": "3",
        "text": "Linker"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q3",
    "text": "In the traditional classification, which generation includes C?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "First"
      },
      {
        "id": "1",
        "text": "Second"
      },
      {
        "id": "2",
        "text": "Fourth"
      },
      {
        "id": "3",
        "text": "Third"
      }
    ],
    "correctAnswers": [
      "3"
    ]
  },
  {
    "id": "q4",
    "text": "An interpreter must always produce a separate executable file before running a program.",
    "marks": 1,
    "type": "true-false",
    "options": [
      {
        "id": "0",
        "text": "True"
      },
      {
        "id": "1",
        "text": "False"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q5",
    "text": "A program written by a programmer in a programming language is called ____ code.",
    "marks": 1,
    "type": "fill-blank",
    "correctAnswers": [
      "source"
    ]
  },
  {
    "id": "q6",
    "text": "Which is a valid C variable name?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "2total"
      },
      {
        "id": "1",
        "text": "total_marks"
      },
      {
        "id": "2",
        "text": "float"
      },
      {
        "id": "3",
        "text": "total-marks"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q7",
    "text": "Which declaration stores a fractional value in a float?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "int price = 12.5;"
      },
      {
        "id": "1",
        "text": "char price = \"12.5\";"
      },
      {
        "id": "2",
        "text": "float price = 12.5f;"
      },
      {
        "id": "3",
        "text": "double price = \"12.5\";"
      }
    ],
    "correctAnswers": [
      "2"
    ]
  },
  {
    "id": "q8",
    "text": "What is printed?\nint x = 8, y = 3;\nprintf(\"%d\", x / y);",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "2.67"
      },
      {
        "id": "1",
        "text": "3"
      },
      {
        "id": "2",
        "text": "5"
      },
      {
        "id": "3",
        "text": "2"
      }
    ],
    "correctAnswers": [
      "3"
    ]
  },
  {
    "id": "q9",
    "text": "Which keyword prevents modification of an object through its declared name?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "static"
      },
      {
        "id": "1",
        "text": "const"
      },
      {
        "id": "2",
        "text": "extern"
      },
      {
        "id": "3",
        "text": "volatile"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q10",
    "text": "An int is always 4 bytes in every C implementation.",
    "marks": 1,
    "type": "true-false",
    "options": [
      {
        "id": "0",
        "text": "True"
      },
      {
        "id": "1",
        "text": "False"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q11",
    "text": "What printf format specifier commonly prints a signed decimal int?",
    "marks": 1,
    "type": "fill-blank",
    "correctAnswers": [
      "%d"
    ]
  },
  {
    "id": "q12",
    "text": "What is the value of result?\nint a = 5, b = 2;\nfloat result = (float)a / b;",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "2.5"
      },
      {
        "id": "1",
        "text": "2.0"
      },
      {
        "id": "2",
        "text": "3.0"
      },
      {
        "id": "3",
        "text": "5.2"
      }
    ],
    "correctAnswers": [
      "0"
    ]
  },
  {
    "id": "q13",
    "text": "What is the decimal equivalent of binary 1011?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "9"
      },
      {
        "id": "1",
        "text": "11"
      },
      {
        "id": "2",
        "text": "12"
      },
      {
        "id": "3",
        "text": "13"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q14",
    "text": "What is the binary equivalent of decimal 13?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "1011"
      },
      {
        "id": "1",
        "text": "1110"
      },
      {
        "id": "2",
        "text": "1101"
      },
      {
        "id": "3",
        "text": "1001"
      }
    ],
    "correctAnswers": [
      "2"
    ]
  },
  {
    "id": "q15",
    "text": "What is the decimal equivalent of octal 17?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "17"
      },
      {
        "id": "1",
        "text": "16"
      },
      {
        "id": "2",
        "text": "14"
      },
      {
        "id": "3",
        "text": "15"
      }
    ],
    "correctAnswers": [
      "3"
    ]
  },
  {
    "id": "q16",
    "text": "What is the decimal equivalent of hexadecimal 2A?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "42"
      },
      {
        "id": "1",
        "text": "32"
      },
      {
        "id": "2",
        "text": "36"
      },
      {
        "id": "3",
        "text": "40"
      }
    ],
    "correctAnswers": [
      "0"
    ]
  },
  {
    "id": "q17",
    "text": "The octal number system uses digits from 0 to 9.",
    "marks": 1,
    "type": "true-false",
    "options": [
      {
        "id": "0",
        "text": "True"
      },
      {
        "id": "1",
        "text": "False"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q18",
    "text": "What is the base of the hexadecimal number system?",
    "marks": 1,
    "type": "fill-blank",
    "correctAnswers": [
      "16"
    ]
  },
  {
    "id": "q19",
    "text": "What is the result of binary addition 101 + 11?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "110"
      },
      {
        "id": "1",
        "text": "1000"
      },
      {
        "id": "2",
        "text": "111"
      },
      {
        "id": "3",
        "text": "1001"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q20",
    "text": "Which declaration creates an integer array with five elements?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "int numbers(5);"
      },
      {
        "id": "1",
        "text": "int numbers[5];"
      },
      {
        "id": "2",
        "text": "array int numbers[5];"
      },
      {
        "id": "3",
        "text": "int[5] numbers;"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q21",
    "text": "What is the index of the last element in int marks[8];?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "8"
      },
      {
        "id": "1",
        "text": "6"
      },
      {
        "id": "2",
        "text": "7"
      },
      {
        "id": "3",
        "text": "9"
      }
    ],
    "correctAnswers": [
      "2"
    ]
  },
  {
    "id": "q22",
    "text": "What is printed?\nint a[5] = {4, 8, 12, 16, 20};\nprintf(\"%d\", a[2]);",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "8"
      },
      {
        "id": "1",
        "text": "12"
      },
      {
        "id": "2",
        "text": "16"
      },
      {
        "id": "3",
        "text": "20"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q23",
    "text": "What is a[3]?\nint a[5] = {7, 9};",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "9"
      },
      {
        "id": "1",
        "text": "7"
      },
      {
        "id": "2",
        "text": "An uninitialized value"
      },
      {
        "id": "3",
        "text": "0"
      }
    ],
    "correctAnswers": [
      "3"
    ]
  },
  {
    "id": "q24",
    "text": "Elements of an array in C are stored in contiguous memory locations.",
    "marks": 1,
    "type": "true-false",
    "options": [
      {
        "id": "0",
        "text": "True"
      },
      {
        "id": "1",
        "text": "False"
      }
    ],
    "correctAnswers": [
      "0"
    ]
  },
  {
    "id": "q25",
    "text": "Complete the expression for the number of elements in the actual array a, within its declaration scope.\nsizeof(a) / ____",
    "marks": 1,
    "type": "fill-blank",
    "correctAnswers": [
      "sizeof(a[0])",
      "sizeof *a",
      "sizeof(*a)",
      "sizeof(a[0])"
    ]
  },
  {
    "id": "q26",
    "text": "What is printed?\nint a[4] = {2, 4, 6, 8};\nint sum = 0;\nfor (int i = 0; i < 4; i++) sum += a[i];\nprintf(\"%d\", sum);",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "18"
      },
      {
        "id": "1",
        "text": "22"
      },
      {
        "id": "2",
        "text": "20"
      },
      {
        "id": "3",
        "text": "16"
      }
    ],
    "correctAnswers": [
      "2"
    ]
  },
  {
    "id": "q27",
    "text": "Which declaration creates a 2D array with 3 rows and 4 columns?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "int a[4][3];"
      },
      {
        "id": "1",
        "text": "int a[3][4];"
      },
      {
        "id": "2",
        "text": "int a[12];"
      },
      {
        "id": "3",
        "text": "int a[3,4];"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q28",
    "text": "How many elements are in int matrix[4][3];?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "7"
      },
      {
        "id": "1",
        "text": "16"
      },
      {
        "id": "2",
        "text": "12"
      },
      {
        "id": "3",
        "text": "8"
      }
    ],
    "correctAnswers": [
      "2"
    ]
  },
  {
    "id": "q29",
    "text": "What is printed?\nint a[2][3] = {{1, 2, 3}, {4, 5, 6}};\nprintf(\"%d\", a[1][2]);",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "5"
      },
      {
        "id": "1",
        "text": "3"
      },
      {
        "id": "2",
        "text": "4"
      },
      {
        "id": "3",
        "text": "6"
      }
    ],
    "correctAnswers": [
      "3"
    ]
  },
  {
    "id": "q30",
    "text": "Which expression accesses the second row and first column of matrix?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "matrix[2][1]"
      },
      {
        "id": "1",
        "text": "matrix[1][0]"
      },
      {
        "id": "2",
        "text": "matrix[0][1]"
      },
      {
        "id": "3",
        "text": "matrix[2][0]"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q31",
    "text": "A standard C 2D array stores its elements in row-major order.",
    "marks": 1,
    "type": "true-false",
    "options": [
      {
        "id": "0",
        "text": "True"
      },
      {
        "id": "1",
        "text": "False"
      }
    ],
    "correctAnswers": [
      "0"
    ]
  },
  {
    "id": "q32",
    "text": "What is printed?\nint a[2][2] = {{1, 2}, {3, 4}};\na[0][1] = a[1][0] + 2;\nprintf(\"%d\", a[0][1]);",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "3"
      },
      {
        "id": "1",
        "text": "4"
      },
      {
        "id": "2",
        "text": "5"
      },
      {
        "id": "3",
        "text": "6"
      }
    ],
    "correctAnswers": [
      "2"
    ]
  },
  {
    "id": "q33",
    "text": "Which declaration creates a 3D array with 2 layers, 3 rows and 4 columns?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "int a[2][3][4];"
      },
      {
        "id": "1",
        "text": "int a[2,3,4];"
      },
      {
        "id": "2",
        "text": "int a[3][4];"
      },
      {
        "id": "3",
        "text": "int a[24][2];"
      }
    ],
    "correctAnswers": [
      "0"
    ]
  },
  {
    "id": "q34",
    "text": "How many elements are in int a[3][2][5];?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "10"
      },
      {
        "id": "1",
        "text": "15"
      },
      {
        "id": "2",
        "text": "30"
      },
      {
        "id": "3",
        "text": "25"
      }
    ],
    "correctAnswers": [
      "2"
    ]
  },
  {
    "id": "q35",
    "text": "What is printed?\nint a[2][2][2] = {{{1, 2}, {3, 4}}, {{5, 6}, {7, 8}}};\nprintf(\"%d\", a[1][0][1]);",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "5"
      },
      {
        "id": "1",
        "text": "6"
      },
      {
        "id": "2",
        "text": "7"
      },
      {
        "id": "3",
        "text": "8"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q36",
    "text": "Complete box indices for the third layer, second row and fourth column. Enter the full expression.",
    "marks": 1,
    "type": "fill-blank",
    "correctAnswers": [
      "box[2][1][3]"
    ]
  },
  {
    "id": "q37",
    "text": "What is a main purpose of a function in C?",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "To store only constant values"
      },
      {
        "id": "1",
        "text": "To perform a specific task and support code reuse"
      },
      {
        "id": "2",
        "text": "To declare arrays only"
      },
      {
        "id": "3",
        "text": "To make all variables global"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q38",
    "text": "What is printed?\nint add(int a, int b) { return a + b; }\n// In main:\nprintf(\"%d\", add(7, 5));",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "75"
      },
      {
        "id": "1",
        "text": "10"
      },
      {
        "id": "2",
        "text": "12"
      },
      {
        "id": "3",
        "text": "35"
      }
    ],
    "correctAnswers": [
      "2"
    ]
  },
  {
    "id": "q39",
    "text": "A void function can return an integer value using return 5; in a valid standard C program.",
    "marks": 1,
    "type": "true-false",
    "options": [
      {
        "id": "0",
        "text": "True"
      },
      {
        "id": "1",
        "text": "False"
      }
    ],
    "correctAnswers": [
      "1"
    ]
  },
  {
    "id": "q40",
    "text": "What is printed?\nint square(int n) { return n * n; }\n// In main, with int x = 3:\nprintf(\"%d\", square(x) + square(2));",
    "marks": 1,
    "type": "multiple-choice",
    "options": [
      {
        "id": "0",
        "text": "10"
      },
      {
        "id": "1",
        "text": "12"
      },
      {
        "id": "2",
        "text": "15"
      },
      {
        "id": "3",
        "text": "13"
      }
    ],
    "correctAnswers": [
      "3"
    ]
  }
];
