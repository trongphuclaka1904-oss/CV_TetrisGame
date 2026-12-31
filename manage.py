#!/usr/bin/env python
import os
import sys

if __name__ == '__main__':
    # Windows không in được tiếng Việt khi kết quả ghi ra file, và lệnh đang chạy sẽ bị hủy giữa chừng.
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding='utf-8')
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'Topic_Container.settings')
    from django.core.management import execute_from_command_line
    execute_from_command_line(sys.argv)
