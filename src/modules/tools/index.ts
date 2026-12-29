/**
 * @Author : Caven Chen
 */

import DrawTool from './DrawTool'
import EditTool from './EditTool'

/**
 * Creates a fresh set of interaction tools for one viewer.
 * @returns A draw tool and an edit tool dedicated to this viewer.
 */
export default function createTools() {
  return {
    drawTool: new DrawTool(),
    editTool: new EditTool(),
  }
}
