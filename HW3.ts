const RECT_WIDTH = 10;
const RECT_HEIGHT = 20;
const SQUARE_SIDE = 15;

abstract class Shape {
  constructor(
    public readonly name: string,
    public readonly color: string
  ) {}

  abstract calculateArea(): number;
}

class Circle extends Shape {
  constructor(color: string, private radius: number) {
    super("Circle", color);
  }
  calculateArea(): number {
    return Math.PI * this.radius ** 2;
  }
}

class Rectangle extends Shape {
  constructor(
    color: string, 
    protected width: number, 
    protected height: number, 
    name: string = "Rectangle"
  ) {
    super(name, color);
  }

  calculateArea(): number {
    return this.width * this.height;
  }

  print(): void {
    console.log(`Area formula for ${this.name}: S = width * height`);
  }
}

class Square extends Rectangle {
  constructor(color: string, side: number) {
    super(color, side, side, "Square");
  }

  override print(): void {
    console.log(`Area formula for ${this.name}: S = side * side`);
  }
}

class Triangle extends Shape {
  constructor(color: string, private base: number, private height: number) {
    super("Triangle", color);
  }
  calculateArea(): number {
    return 0.5 * this.base * this.height;
  }
}

const shapes: Shape[] = [
  new Circle("Red", 5),
  new Rectangle("Blue", RECT_WIDTH, RECT_HEIGHT),
  new Square("Green", SQUARE_SIDE),
  new Triangle("Yellow", 10, 5)
];

shapes.forEach(shape => {
  if (shape instanceof Rectangle) {
    console.log(`${shape.name} (${shape.color}): ${shape.calculateArea().toFixed(2)}`);
    shape.print();
  }
});