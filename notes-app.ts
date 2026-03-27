type StartsWithUppercase<StringPart extends string> =
  StringPart extends Uncapitalize<StringPart> ? false : true;

type CamelToSnake<Text extends string> =
  Text extends `${infer CurrentChar}${infer RestOfString}`
    ? StartsWithUppercase<RestOfString> extends true
      ? `${Uncapitalize<CurrentChar>}_${CamelToSnake<RestOfString>}`
      : `${Uncapitalize<CurrentChar>}${CamelToSnake<RestOfString>}`
    : Text;

type SnakeToCamel<T extends string> =
  T extends `${infer Head}_${infer Tail}`
    ? `${Head}${Capitalize<SnakeToCamel<Tail>>}`
    : T;

type MapToSnakeCaseDTO<T> = {
  [K in keyof T as CamelToSnake<K & string>]: T[K];
};

type MapToCamelCaseDomain<T> = {
  [K in keyof T as SnakeToCamel<K & string>]: T[K];
};

type SortBy = 'status' | 'createdAt';

interface Note {
  noteId: string;
  noteTitle: string;
  noteContent: string;
  createdAt: string;
  updatedAt: string;
  isCompleted: boolean;
  type: 'default' | 'confirmation';
}

type NoteServerDTO = MapToSnakeCaseDTO<Note>;
type ReconstructedNote = MapToCamelCaseDomain<NoteServerDTO>;

type NoteCreatePayload = Pick<Note, 'noteTitle' | 'noteContent' | 'type'>;
type NoteEditPayload = Partial<Pick<Note, 'noteTitle' | 'noteContent'>> & { updatedAt: string };

function mapToDTO(data: ReconstructedNote): NoteServerDTO {
  return {
    note_id: data.noteId,
    note_title: data.noteTitle,
    note_content: data.noteContent,
    created_at: data.createdAt,
    updated_at: data.updatedAt,
    is_completed: data.isCompleted,
    type: data.type,
  };
}

function mapFromDTO(data: NoteServerDTO): ReconstructedNote {
  return {
    noteId: data.note_id,
    noteTitle: data.note_title,
    noteContent: data.note_content,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    isCompleted: data.is_completed,
    type: data.type,
  };
}

function SanitizeInput(
  _target: unknown,
  _propertyKey: string,
  descriptor: PropertyDescriptor,
): PropertyDescriptor {
  const original = descriptor.value;

  descriptor.value = function (...args: unknown[]) {
    const sanitized = args.map((arg) => {
      if (arg && typeof arg === 'object') {
        const copy = { ...arg } as Record<string, unknown>;
        if (typeof copy['noteTitle'] === 'string') copy['noteTitle'] = (copy['noteTitle'] as string).trim();
        if (typeof copy['noteContent'] === 'string') copy['noteContent'] = (copy['noteContent'] as string).trim();
        return copy;
      }
      return arg;
    });
    return original.apply(this, sanitized);
  };

  return descriptor;
}

function ValidateNotEmpty(
  _target: unknown,
  _propertyKey: string,
  descriptor: PropertyDescriptor,
): PropertyDescriptor {
  const original = descriptor.value;

  descriptor.value = function (...args: unknown[]) {
    for (const arg of args) {
      if (arg && typeof arg === 'object') {
        const obj = arg as Record<string, unknown>;
        if ('noteTitle' in obj && obj['noteTitle'] === '') throw new Error('Note title cannot be empty.');
        if ('noteContent' in obj && obj['noteContent'] === '') throw new Error('Note content cannot be empty.');
      }
    }
    return original.apply(this, args);
  };

  return descriptor;
}

function AutoUpdateTimestamp(
  _target: unknown,
  _propertyKey: string,
  descriptor: PropertyDescriptor,
): PropertyDescriptor {
  const original = descriptor.value;

  descriptor.value = function (...args: unknown[]) {
    const patched = args.map((arg) => {
      if (arg && typeof arg === 'object' && 'updatedAt' in arg) {
        return { ...arg, updatedAt: new Date().toISOString() };
      }
      return arg;
    });
    return original.apply(this, patched);
  };

  return descriptor;
}

abstract class BaseNote implements Note {
  readonly noteId: string;
  noteTitle: string;
  noteContent: string;
  readonly createdAt: string;
  updatedAt: string;
  isCompleted: boolean;
  readonly type: 'default' | 'confirmation';

  constructor(data: Note) {
    this.noteId = data.noteId;
    this.noteTitle = data.noteTitle;
    this.noteContent = data.noteContent;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.isCompleted = data.isCompleted;
    this.type = data.type;
  }
}

class DefaultNote extends BaseNote {
  constructor(data: Note) {
    super({ ...data, type: 'default' });
  }
}

class ConfirmationNote extends BaseNote {
  constructor(data: Note) {
    super({ ...data, type: 'confirmation' });
  }

  public confirmEdit(): boolean {
    return true;
  }

  public confirmDelete(): boolean {
    return true;
  }
}

function createNote(data: Note): BaseNote {
  return data.type === 'confirmation'
    ? new ConfirmationNote(data)
    : new DefaultNote(data);
}

class NoteList {
  private _notes: BaseNote[] = [];

  public loadFromServer(serverData: ReadonlyArray<NoteServerDTO>): void {
    this._notes = serverData.map((dto) => createNote(mapFromDTO(dto) as Note));
  }

  public exportToServer(): ReadonlyArray<NoteServerDTO> {
    return this._notes.map((note) => mapToDTO(note as unknown as ReconstructedNote));
  }

  @SanitizeInput
  @ValidateNotEmpty
  public add(payload: NoteCreatePayload): BaseNote {
    const now = new Date().toISOString();

    const note = createNote({
      noteId: crypto.randomUUID?.() ?? String(Date.now()),
      noteTitle: payload.noteTitle,
      noteContent: payload.noteContent,
      createdAt: now,
      updatedAt: now,
      isCompleted: false,
      type: payload.type,
    });

    this._notes.push(note);
    return note;
  }

  public delete(noteId: string): void {
    const note = this.findByIdOrThrow(noteId);

    if (note instanceof ConfirmationNote && !note.confirmDelete()) {
      throw new Error('Deletion was not confirmed.');
    }

    this._notes = this._notes.filter((n) => n.noteId !== noteId);
  }

  @AutoUpdateTimestamp
  @SanitizeInput
  @ValidateNotEmpty
  public edit(noteId: string, updates: NoteEditPayload): BaseNote {
    const note = this.findByIdOrThrow(noteId);

    if (note instanceof ConfirmationNote && !note.confirmEdit()) {
      throw new Error('Edit was not confirmed.');
    }

    if (updates.noteTitle !== undefined) note.noteTitle = updates.noteTitle;
    if (updates.noteContent !== undefined) note.noteContent = updates.noteContent;
    if (updates.updatedAt !== undefined) note.updatedAt = updates.updatedAt;

    return note;
  }

  public getById(noteId: string): BaseNote {
    return this.findByIdOrThrow(noteId);
  }

  public markCompleted(noteId: string): void {
    const note = this.findByIdOrThrow(noteId);
    note.isCompleted = true;
    note.updatedAt = new Date().toISOString();
  }

  public getStats(): { readonly total: number; readonly incomplete: number } {
    return {
      total: this._notes.length,
      incomplete: this._notes.filter((n) => !n.isCompleted).length,
    };
  }

  public search(query: string): ReadonlyArray<BaseNote> {
    const lower = query.toLowerCase();
    return this._notes.filter(
      (n) =>
        n.noteTitle.toLowerCase().includes(lower) ||
        n.noteContent.toLowerCase().includes(lower),
    );
  }

  public sort(by: SortBy): ReadonlyArray<BaseNote> {
    const copy = [...this._notes];

    if (by === 'status') {
      return copy.sort((a, b) => Number(a.isCompleted) - Number(b.isCompleted));
    }

    return copy.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
  }

  public get all(): ReadonlyArray<BaseNote> {
    return [...this._notes];
  }

  private findByIdOrThrow(noteId: string): BaseNote {
    const note = this._notes.find((n) => n.noteId === noteId);
    if (!note) throw new Error(`Note with id "${noteId}" not found.`);
    return note;
  }
}

const mockServerResponse: NoteServerDTO[] = [
  {
    note_id: '1',
    note_title: 'Прочитати: Великий Гетсбі (Ф. Скотт Фіцджеральд)',
    note_content: 'Проаналізувати мотив «зеленого вогника» та крах американської мрії.',
    created_at: '2026-02-01T10:00:00Z',
    updated_at: '2026-02-02T15:30:00Z',
    is_completed: true,
    type: 'default',
  },
  {
    note_id: '2',
    note_title: 'Купити: На Західному фронті без змін (Е.М. Ремарк)',
    note_content: 'Звернути увагу на контраст між мирним життям та жахами окопів.',
    created_at: '2026-02-05T09:15:00Z',
    updated_at: '2026-02-05T09:15:00Z',
    is_completed: false,
    type: 'confirmation',
  },
  {
    note_id: '3',
    note_title: 'Написати есе: Фієста (Е. Хемінґвей)',
    note_content: 'Розібрати «принцип айсберга» Хемінґвея.',
    created_at: '2026-02-10T14:20:00Z',
    updated_at: '2026-02-12T11:00:00Z',
    is_completed: false,
    type: 'default',
  },
];

const noteList = new NoteList();

noteList.loadFromServer(mockServerResponse);
console.log(noteList.all);
console.log(noteList.getStats());

console.log(noteList.search('Ремарк'));

noteList.edit('1', { noteTitle: '  Оновлена назва  ', noteContent: 'Оновлений зміст', updatedAt: '' });
console.log(noteList.getById('1'));

noteList.edit('2', { noteContent: 'Оновлений зміст для confirmation', updatedAt: '' });
console.log(noteList.getById('2'));

noteList.markCompleted('3');
console.log(noteList.getStats());

const newNote = noteList.add({
  noteTitle: '  Нова нотатка  ',
  noteContent: '  Зміст нової нотатки  ',
  type: 'default',
});
console.log(newNote);

try {
  noteList.add({ noteTitle: '   ', noteContent: 'test', type: 'default' });
} catch (e: any) {
  console.log('Error:', e.message);
}

console.log(noteList.sort('status').map((n) => `${n.noteTitle} — ${n.isCompleted}`));
console.log(noteList.sort('createdAt').map((n) => `${n.noteTitle} — ${n.createdAt}`));

noteList.delete('2');
console.log(noteList.getStats());
console.log(noteList.exportToServer());
