# Dacia Sandero III · MagSafe charger tray

3D-printable tray for the Dacia Sandero III that holds a phone on an inclined MagSafe charger (JSAUX WP1501 puck, measured Ø56 × 6 mm) and stores its 1 m USB-C cable, or — without the charger — organizes small items in removable compartments.

Everything is parametric in [SolidCraft](https://solidcraft.app) (`dacia_sandero_iii_magsafe_charger_tray.sc`, 3 configurations) and exported as STEP, 3MF (one per print plate) and STL.

| MagSafe stand | Rear (cable spool + USB tab) | Organizer variant |
|---|---|---|
| ![MagSafe stand](images/magsafe-iso.png) | ![Rear view](images/magsafe-rear.png) | ![Organizer](images/organizer-iso.png) |

![Top view](images/magsafe-top.png)

## Parts

| Body | Configuration | Print plate |
|---|---|---|
| **Tray** — 162.8 × 138.1 × 25 mm, 2 mm walls, original nose (R10/R8 sweep) | both | `plate1_tray` |
| **MagSafe Plate** — removable, 146 mm wide, 4 mm thick, 60° incline, Ø55.9 mm press-fit rim (6 mm tall), camera relief at 9 o'clock, puck push-out hole | MagSafe stand | `plate2_magsafe` |
| **Cable Spool Module** — removable false floor with an oval spool (R12 ends, 17 mm winding height, sloped retention flange) and a vertical USB tab with a 3.05 mm grip notch | MagSafe stand | `plate2_magsafe` |
| **Rear Organizer** — removable false floor with ¾–¼ compartments | Organizer | `plate3_organizer` |
| **Front Divider** — low plate that slides into the same rails as the MagSafe plate | Organizer | `plate3_organizer` |

The MagSafe plate and the Front Divider are mutually exclusive (same rails); so are the Cable Spool Module and the Rear Organizer (same catches). Print either `plate2_magsafe` **or** `plate3_organizer`, not both.

## Printing

- PLA or PETG, 0.2 mm layers, 3 perimeters, 4 top/bottom layers.
- Print every part as oriented in the files (tray floor on the bed). The rails, catches and spool flange are self-supporting; the only horizontal features are the two rear catches of the tray, and the floor under them is already opened so supports start on the build plate and pull away from below.
- No supports needed on the plate, module or organizer.
- **Test the puck fit first**: print just the plate (or a Ø55.9 mm ring) and check that the WP1501 snaps into the rim. Adjust `magsafe_diametral_clearance` (−0.1 mm default = press fit for a measured Ø56 puck; positive = loose) and re-export.
- The cable notch and spool assume a Ø3.2 mm cable (`cable_diameter`); measure yours.

## Assembly

1. **MagSafe stand**: drop the plate into the two side rails from above (0.3 mm clearance per face), foot first. Press the puck into the rim from the front; route the cable through the 9 o'clock relief and down through the bottom exit.
2. **Cable Spool Module**: place it flat on the tray floor 6 mm forward of its final position, then slide it 6 mm rearward so the ears go under the wall tabs and the flex clip engages the floor stop. Wind the cable around the spool (about 5 turns), pinch the free end in the USB tab and plug it into the phone.
3. **Organizer variant**: same drop-and-slide motion for the Rear Organizer; slide the Front Divider into the rails.

To remove a module, lift its clip pull tab and slide it forward.

## Key parameters (SolidCraft)

| Parameter | Default | Meaning |
|---|---|---|
| `magsafe_angle` | 60° | Plate incline from the tray floor |
| `puck_d` | 56 mm | Puck seat diameter (measured WP1501) |
| `magsafe_diametral_clearance` | −0.1 mm | Press fit (−) or clearance (+) of the rim |
| `magsafe_rim` | 6 mm | Rim height above the plate face |
| `phone_height` | 77 mm | Phone short side in landscape, with case |
| `cable_diameter` | 3.2 mm | Cable outer diameter |
| `spool_span`, `spool_height`, `spool_end_radius`, `spool_flange` | 70 / 17 / 12 / 3 mm | Oval spool |
| `usb_tab_x`, `usb_tab_height`, `usb_tab_pressure`, `usb_tab_mouth` | auto / 34 / 0.15 / auto | USB cable tab |
| `rail_clearance`, `rail_lip`, `rail_height` | 0.3 / 2.08 / 10 mm | Side rails for plate and divider |
| `module_thickness`, `module_clearance` | 2.5 / 0.3 mm | Removable false floors |

Configurations in the `.sc`: **MagSafe stand**, **Organizer without charger**, **All parts** (for inspection only — alternatives overlap on purpose).

## Files

```
dacia_sandero_iii_magsafe_charger_tray.sc   SolidCraft source (parametric, 3 configurations)
export/
  dacia_sandero_iii_magsafe_charger_tray.step          all bodies, for any CAD
  ..._plate1_tray.3mf                                 tray
  ..._plate2_magsafe.3mf                              MagSafe plate + cable spool module
  ..._plate3_organizer.3mf                            rear organizer + front divider
  ...__<body>.stl                                     one STL per body
images/                                     previews (tools/render_stl.js)
```

## Notes

- Designed around an iPhone 15 Pro (landscape, with case) on a JSAUX WP1501; the camera bumper clears through the 60° relief at 9 o'clock. Other phones/chargers: adjust `puck_d`, `phone_height` and `magsafe_angle`.
- Physical fit of the puck, the clip and the cable grip is not yet validated on a print — feedback welcome.
- No license chosen yet; add a `LICENSE` file before redistributing.
