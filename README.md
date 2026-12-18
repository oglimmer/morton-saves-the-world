# Morton Saves the World

Open **index.html** in a modern browser. All artwork, code and sound effects work offline. Select **Start Game** or press Enter. The boulder waits for your first move.

In 1945, a British explorer crash-lands in the Amazon. His route home leads through the Monglo Temple, an Egyptian pyramid, Falkenstein Castle and a missile base targeting London. Free the three airmen by reaching their cells. Poke each red relay in the base to stop the launch.

## Controls

| Key | Action |
| --- | --- |
| Left / right | Run or turn |
| Up | Jump, grab a rope or climb |
| Down | Crouch or descend a ladder or rope |
| Down with left / right | Crawl |
| Space + up | Shoot in the direction Morton faces |
| Space + down | Place dynamite at your feet |
| Space + left / right | Poke a trap, stun a guard or operate a lever |
| Escape or P | Pause or resume |
| M | Toggle sound |

WASD also works. A controller works too: stick or D-pad to move, A to jump (and to confirm in menus), B / X / RB / RT for fire, Start to pause. Press a button once so the browser sees the controller. On a touchscreen use the arrows and FIRE. Hold fire **before** tapping a direction. Release it to move again. To climb down, line up with the ladder and press down on its own.

## Survival

- Follow gold arrows to the next room. Each of the four chapters has eight rooms, with checkpoints in rooms 1, 3, 5 and 7.
- You get five lives, five bullets and three sticks of TNT per chapter. A death restores the checkpoint inventory and score, resets the area and costs a life. Game over lets you retry the chapter. Progress lasts until you leave the game or reload the page.
- A white cross marks supplies. Each crate contains two rounds and one stick of TNT. Save explosives for cracked masonry. The fuse lasts a second and a half. Get at least three Morton widths away.
- Duck after poking a dart trap. Watch for the green light before crossing a laser. If you have no explosives left, backtrack for crates or choose **Restart Level** in the pause menu.

## Development

The game uses two HTML canvases, a fixed 60 Hz simulation and synthesized Web Audio effects. There is no build step. Edit room data in `rooms.js` and physics in `game.js`.

Run `node test/routes.cjs` from this folder to check each room independently, replay the whole campaign with carried resources, and test checkpoint recovery, dynamite, stuns and game over. The replay uses directional and fire inputs. It contains spoilers.
