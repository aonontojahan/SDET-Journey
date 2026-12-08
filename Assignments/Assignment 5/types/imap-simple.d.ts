declare module 'imap-simple' {
  export interface MessagePart {
    which: string;
    body: any;
  }

  export interface Message {
    attributes: { uid: number; [key: string]: any };
    parts: MessagePart[];
  }

  export interface ImapSimple {
    openBox(boxName: string): Promise<any>;
    search(searchCriteria: any[], fetchOptions: any): Promise<Message[]>;
    addFlags(source: number | number[], flag: string): Promise<void>;
    end(): Promise<void>;
  }

  export function connect(options: any): Promise<ImapSimple>;
}
