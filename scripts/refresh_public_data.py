#!/usr/bin/env python3
"""Run the collectors. Lorcast needs no key. YouTube and Twitch run only when keys are set."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from harness.collectors import lorcast, social  # noqa: E402


def main():
    failed = False
    for name, run in (("lorcast", lorcast.collect), ("youtube", social.youtube), ("twitch", social.twitch)):
        try:
            print(run())
        except Exception as error:  # print the kind only, so no request detail or key can leak
            failed = True
            print(f"{name}: failed ({type(error).__name__} {getattr(error, 'code', '')})")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
