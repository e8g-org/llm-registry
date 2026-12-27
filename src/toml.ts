/**
 * Thin adapter over `smol-toml` for parsing TOML documents with uniform error formatting.
 */
import { parse, TomlError } from "smol-toml";

/** Parsed TOML table mapping keys to values. */
export type Table = Record<string, unknown>;

/** A TOML table: smol-toml returns dates as objects, which are not tables. */
export function isTable(v: unknown): v is Table {
  return v !== null && typeof v === "object" && !Array.isArray(v) && !(v instanceof Date);
}

function formatTomlError(err: TomlError, file?: string): string {
  const reason = err.message.split("\n", 1)[0].replace(/^Invalid TOML document:\s*/, "");
  return file ? `${file}:${err.line}: ${reason}` : `line ${err.line}: ${reason}`;
}

/**
 * Parse a TOML document into a table.
 *
 * Syntax and semantic errors (including duplicate keys or tables) are rethrown
 * with the source file name (when provided) and 1-based line number.
 */
export function parseToml(src: string, file?: string): Table {
  try {
    return parse(src) as Table;
  } catch (err) {
    if (err instanceof TomlError) {
      throw new Error(formatTomlError(err, file), { cause: err });
    }
    throw err;
  }
}
