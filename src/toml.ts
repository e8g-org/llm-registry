/*!
 * The single-file release bundle inlines smol-toml (https://github.com/squirrelchat/smol-toml):
 *
 * Copyright (c) Squirrel Chat et al., All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice, this
 *    list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holder nor the names of its contributors
 *    may be used to endorse or promote products derived from this software without
 *    specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
 * ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
 * WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
 * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
 * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
 * SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
 * CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
 * OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
 * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */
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
