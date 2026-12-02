export interface PickedFile {
  /** file:// or content:// from the picker. */
  uri: string;
  name: string;
  /** MIME type. */
  type: string;
}

/**
 * Append a picked file to multipart form data.
 *
 * React Native's FormData takes `{ uri, name, type }` and streams the file
 * from disk; one helper keeps every upload call site in that shape.
 */
export async function appendFile(form: FormData, field: string, file: PickedFile): Promise<void> {
  form.append(field, file as any);
}
