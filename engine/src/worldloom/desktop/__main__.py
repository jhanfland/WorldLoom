import argparse

from worldloom.desktop.app import DEV_PORT, DesktopApp


def main() -> None:
    parser = argparse.ArgumentParser(prog="worldloom")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--serve", action="store_true", help="run only the API, for UI development")
    mode.add_argument("--smoke-test", action="store_true", help="check a build, then exit")
    options = parser.parse_args()

    if options.serve:
        DesktopApp(token="dev", port=DEV_PORT).serve()  # noqa: S106 - known, local-only dev value
    elif options.smoke_test:
        DesktopApp().smoke_test()
    else:
        DesktopApp().open_window()


if __name__ == "__main__":
    main()
