"""Fix emoji print statements in seed_data.py for Windows cp1252 compatibility."""
import re

with open('seed_data.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Map every line containing print( with emojis to ASCII equivalent
lines = content.split('\n')
fixed = []
for line in lines:
    if 'print(' in line and any(ord(c) > 127 for c in line):
        # Replace the whole print string with ASCII
        new_line = re.sub(
            r'print\(f?"[^"]*"\)',
            lambda m: m.group(0)
                .replace('\U0001f331', '[SEED]')
                .replace('\u2705', '[OK]')
                .replace('\U0001f389', '[DONE]')
                .replace('\U0001f4e6', '[ORDERS]')
                .encode('ascii', 'replace').decode('ascii'),
            line
        )
        fixed.append(new_line)
    else:
        fixed.append(line)

content = '\n'.join(fixed)

with open('seed_data.py', 'w', encoding='utf-8') as f:
    f.write(content)

print('seed_data.py emoji fix complete.')
