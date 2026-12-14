import os
O='/tmp/claude-0/s/676519686802/scratchpad/edit2/'
src=open(O+'assemble2.py').read()
exec(compile(src.split('# 1. B-roll')[0]+'# 2. picture'+src.split('# 2. picture')[1],'a2','exec'))
