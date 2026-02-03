enum GroupStatus {
  Active = 'active',
  Finished = 'finished',
  Planned = 'planned'
}

class School {
  _areas: Area[] = [];
  _lecturers: {
    name: string;
    surname: string;
    position: string;
    company: string;
    experience: number;
    courses: string[];
    contacts: string;
  }[] = [];

  get areas(): Area[] {
    return this._areas;
  }

  get lecturers(): any[] {
    return this._lecturers;
  }

  addArea(area: Area): void {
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
  _levels: Level[] = [];
  _name: string;

  constructor(name: string) {
    this._name = name;
  }

  get name(): string {
    return this._name;
  }

  get levels(): Level[] {
    return this._levels;
  }

  addLevel(level: Level): void {
    this._levels.push(level);
  }

  removeLevel(levelName: string): void {
    this._levels = this._levels.filter(level => level.name !== levelName);
  }
}

class Level {
  _groups: Group[] = [];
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

  get groups(): Group[] {
    return this._groups;
  }

  addGroup(group: Group): void {
    this._groups.push(group);
  }

  removeGroup(groupName: string): void {
    this._groups = this._groups.filter(group => group.directionName !== groupName);
  }
}

class Group {
  _area: Area | null = null;
  _status: GroupStatus = GroupStatus.Active;
  _students: Student[] = []; 

  directionName: string;
  levelName: string;

  constructor(directionName: string, levelName: string) {
    this.directionName = directionName;
    this.levelName = levelName;
  }

  get area(): Area | null {
    return this._area;
  }

  get status(): GroupStatus {
    return this._status;
  }

  get students(): Student[] {
    return this._students;
  }

  setStatus(status: GroupStatus): void {
    this._status = status;
  }

  addStudent(student: Student): void {
    this._students.push(student);
  }

  removeStudent(lastName: string): void {
    this._students = this._students.filter(s => s._lastName !== lastName);
  }

  showPerformance(): Student[] {
    return [...this._students].sort((a, b) => b.getPerformanceRating() - a.getPerformanceRating());
  }
}

class Student {
  _firstName: string;
  _lastName: string;
  _birthYear: number;
  _grades: { workName: string; mark: number }[] = []; 
  _visits: { lesson: string; present: boolean }[] = [];

  constructor(firstName: string, lastName: string, birthYear: number) {
    this._firstName = firstName;
    this._lastName = lastName;
    this._birthYear = birthYear;
  }

  get fullName(): string {
    return `${this._lastName} ${this._firstName}`;
  }

  set fullName(value: string) {
    const [lastName, firstName] = value.split(' ');
    this._lastName = lastName || '';
    this._firstName = firstName || '';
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
    const gradeValues = this._grades.map(g => g.mark);

    if (!gradeValues.length) return 0;

    const averageGrade = gradeValues.reduce((sum, grade) => sum + grade, 0) / gradeValues.length;
    const attendancePercentage = (this._visits.filter(v => v.present).length / this._visits.length) * 100;

    return (averageGrade + (isNaN(attendancePercentage) ? 0 : attendancePercentage)) / 2;
  }
}