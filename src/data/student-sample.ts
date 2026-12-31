import type { KeyedQuestion } from "../types/quiz";

export const sampleQuestions: KeyedQuestion[] = [
  {id:"sample01",type:"multiple-choice",text:"Which C type is commonly used to store a single character?",marks:1,
    options:[{id:"a",text:"char"},{id:"b",text:"float"},{id:"c",text:"void"},{id:"d",text:"double"}],correctAnswers:["a"]},
  {id:"sample02",type:"true-false",text:"Array indexing in C begins at zero.",marks:1,
    options:[{id:"true",text:"True"},{id:"false",text:"False"}],correctAnswers:["true"]},
  {id:"sample03",type:"numeric",text:"How many elements are in an array declared as int grid[2][5]?",marks:1,correctAnswers:["10"]},
  {id:"sample04",type:"fill-blank",text:"Complete the C keyword used to return a value from a function.",marks:1,correctAnswers:["return"]},
  {id:"sample05",type:"multiple-choice",text:"What value does the expression 17 % 5 produce in C?",marks:1,
    options:[{id:"a",text:"2"},{id:"b",text:"3"},{id:"c",text:"5"},{id:"d",text:"12"}],correctAnswers:["a"]},
  {id:"sample06",type:"multiple-select",text:"Which of these are integer types in C? Select all that apply.",marks:1,
    options:[{id:"a",text:"short"},{id:"b",text:"double"},{id:"c",text:"long"},{id:"d",text:"float"}],correctAnswers:["a","c"]},
  {id:"sample07",type:"true-false",text:"A function prototype can declare a function before its definition.",marks:1,
    options:[{id:"true",text:"True"},{id:"false",text:"False"}],correctAnswers:["true"]},
  {id:"sample08",type:"numeric",text:"What is the decimal value of binary 1100?",marks:1,correctAnswers:["12"]},
  {id:"sample09",type:"ordering",text:"Arrange these steps for a typical function call in order.",marks:1,
    options:[{id:"a",text:"Evaluate the arguments"},{id:"b",text:"Execute the function body"},{id:"c",text:"Return control to the caller"}],correctAnswers:["a","b","c"]},
  {id:"sample10",type:"multiple-choice",text:"Which declaration creates a three-dimensional array?",marks:1,
    options:[{id:"a",text:"int a[2][3];"},{id:"b",text:"int a[2][3][4];"},{id:"c",text:"int a[2];"},{id:"d",text:"int a;"}],correctAnswers:["b"]}
];

