import os
import random
import select
import shutil
import sys
import termios
import time
import tty


def main():
    if not sys.stdin.isatty() or not sys.stdout.isatty():
        print("The screensaver needs an interactive terminal.")
        return 0

    input_fd = sys.stdin.fileno()
    previous_terminal = termios.tcgetattr(input_fd)
    width, height = shutil.get_terminal_size((80, 24))
    star_count = max(20, min(100, width * max(1, height - 2) // 25))
    stars = [
        {
            "x": random.randrange(width),
            "y": random.randrange(max(1, height - 2)),
            "speed": random.choice((0.2, 0.35, 0.5, 0.75)),
            "symbol": random.choice((".", "+", "*")),
        }
        for _ in range(star_count)
    ]

    try:
        tty.setcbreak(input_fd)
        sys.stdout.write("\033[2J\033[?25l")
        while True:
            if select.select([sys.stdin], [], [], 0.05)[0]:
                key = os.read(input_fd, 1)
                if key in (b"q", b"Q", b"\x1b"):
                    break

            width, height = shutil.get_terminal_size((80, 24))
            canvas = [[" " for _ in range(width)] for _ in range(height)]
            if height > 0:
                title = " S_L_WEB // STARFIELD "
                canvas[0][: min(width, len(title))] = title[:width]
            for star in stars:
                star["y"] += star["speed"]
                if star["y"] >= height - 2:
                    star["x"] = random.randrange(width)
                    star["y"] = 1
                    star["speed"] = random.choice((0.2, 0.35, 0.5, 0.75))
                x = star["x"]
                y = int(star["y"])
                if 0 <= y < height - 1 and 0 <= x < width:
                    canvas[y][x] = star["symbol"]

            if height > 1:
                hint = " Press q or Esc to return to the launchpad "
                canvas[-1][: min(width, len(hint))] = hint[:width]

            output = ["\033[H"]
            for row_index, row in enumerate(canvas):
                color = "\033[96m" if row_index in (0, height - 1) else "\033[94m"
                output.append(color + "".join(row) + "\033[0m")
            sys.stdout.write("\n".join(output))
            sys.stdout.flush()
    except KeyboardInterrupt:
        pass
    finally:
        termios.tcsetattr(input_fd, termios.TCSADRAIN, previous_terminal)
        sys.stdout.write("\033[?25h\033[0m\n")
        sys.stdout.flush()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
