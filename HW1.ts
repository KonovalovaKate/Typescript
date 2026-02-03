class School {
  _areas: any[] = [];
  _lecturers: any[] = [];

  get areas(): any[] {
    return this._areas;
  }

  get lecturers(): any[] {
    return this._lecturers;
  }

  addArea(area: any): void {
    this._areas.push(area);
  }

  removeArea(areaName: string): void {
    this._areas = this._areas.filter(area => area.name !== areaName);
  }

  addLecturer(lecturer: any): void {
    this._lecturers.push(lecturer);
  }

  removeLecturer(surname: string): void {
    this._lecturers = this._lecturers.filter(l => l.surname !== surname);
  }
}

class Area {
  _levels: any[] = [];
  _name: string;

  constructor(name: string) {
    this._name = name;
  }

  get name(): string {
    return this._name;
  }

  get levels(): any[] {
    return this._levels;
  }

  addLevel(level: any): void {
    this._levels.push(level);
  }

  removeLevel(levelName: string): void {
    this._levels = this._levels.filter(level => level.name !== levelName);
  }
}

class Level {
  _groups: any[] = [];
  _name: string;
  _description: string;

  constructor(name: string, description: string) {
    this._name = name;
    this._description = description;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get groups(): any[] {
    return this._groups;
  }

  addGroup(group: any): void {
    this._groups.push(group);
  }

  removeGroup(groupName: string): void {
    this._groups = this._groups.filter(group => group.directionName !== groupName);
  }
}

class Group {
  _area: any;
  _status: string = 'active';
  _students: any[] = [];

  directionName: string;
  levelName: string;

  constructor(directionName: string, levelName: string) {
    this.directionName = directionName;
    this.levelName = levelName;
  }

  get status(): string {
    return this._status;
  }

  setStatus(value: string): void {
    this._status = value;
  }

  addStudent(student: any): void {
    this._students.push(student);
  }

  removeStudent(lastName: string): void {
    this._students = this._students.filter(s => s._lastName !== lastName);
  }

  showPerformance(): any[] {
    const sortedStudents = [...this._students].sort((a, b) => b.getPerformanceRating() - a.getPerformanceRating());
    return sortedStudents;
  }
}

class Student {
  _firstName: string;
  _lastName: string;
  _birthYear: number;
  _grades: any[] = [];
  _visits: any[] = [];

  constructor(firstName: string, lastName: string, birthYear: number) {
    this._firstName = firstName;
    this._lastName = lastName;
    this._birthYear = birthYear;
  }

  get fullName(): string {
    return `${this._lastName} ${this._firstName}`;
  }

  set fullName(value: string) {
    const parts = value.split(' ');
    this._lastName = parts[0];
    this._firstName = parts[1];
  }

  get age(): number {
    return new Date().getFullYear() - this._birthYear;
  }

  setGrade(workName: string, mark: number): void {
    this._grades.push({ workName, mark });
  }

  setVisit(lesson: string, present: boolean): void {
    this._visits.push({ lesson, present });
  }

  getPerformanceRating(): number {
    const gradeValues: number[] = this._grades.map(g => g.mark);

    if (!gradeValues.length) return 0;

    const averageGrade: number = gradeValues.reduce((sum, grade) => sum + grade, 0) / gradeValues.length;
    const attendancePercentage: number = (this._visits.filter(v => v.present).length / this._visits.length) * 100;

    return (averageGrade + (isNaN(attendancePercentage) ? 0 : attendancePercentage)) / 2;
  }
}