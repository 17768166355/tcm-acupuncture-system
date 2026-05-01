#!/usr/bin/env python3
"""
搜索B站真实针灸穴位视频BV号
为50个常见穴位搜索B站上的针灸教学视频，提取真实的BV号
"""

import re
import json
import time
import urllib.request
import urllib.parse
import ssl
import sys

# 禁用SSL证书验证（仅用于搜索）
ssl._create_default_https_context = ssl._create_unverified_context

# 50个穴位列表
acupoints = [
    ('LI4','合谷','hegu'), ('ST36','足三里','zusanli'), ('SP6','三阴交','sanyinjiao'),
    ('LR3','太冲','taichong'), ('PC6','内关','neiguan'), ('LI11','曲池','quchi'),
    ('SP10','血海','xuehai'), ('GB34','阳陵泉','yanglingquan'), ('BL40','委中','weizhong'),
    ('KI3','太溪','taixi'), ('DU20','百会','baihui'), ('GB20','风池','fengchi'),
    ('GB21','肩井','jianjing'), ('RN17','膻中','danzhong'), ('RN6','气海','qihai'),
    ('RN4','关元','guanyuan'), ('RN12','中脘','zhongwan'), ('DU4','命门','mingmen'),
    ('BL23','肾俞','shenshu'), ('BL18','肝俞','ganshu'), ('BL20','脾俞','pishu'),
    ('BL15','心俞','xinshu'), ('BL13','肺俞','feishu'), ('DU14','大椎','dazhui'),
    ('DU26','人中','renzhong'), ('HT7','神门','shenmen'), ('LU7','列缺','lieque'),
    ('LU5','尺泽','chize'), ('LU11','少商','shaoshang'), ('LI1','商阳','shangyang'),
    ('LI20','迎香','yingxiang'), ('ST40','丰隆','fenglong'), ('SP4','公孙','gongsun'),
    ('SP3','太白','taibai'), ('SP9','阴陵泉','yinlingquan'), ('HT5','通里','tongli'),
    ('SI3','后溪','houxi'), ('SI11','天宗','tianzong'), ('SI19','听宫','tinggong'),
    ('BL2','攒竹','cuanzhu'), ('GB30','环跳','huantiao'), ('GB39','悬钟','xuanzhong'),
    ('LR2','行间','xingjian'), ('LR14','期门','qimen'), ('LR13','章门','zhangmen'),
    ('RN3','中极','zhongji'), ('RN15','鸠尾','jiuwei'), ('DU1','长强','changqiang'),
    ('EX-HN3','印堂','yintang'),
]

# 移动端User-Agent
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/91.0.4472.120 Mobile Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
    'Referer': 'https://www.bilibili.com/',
}

# BV号正则
BV_PATTERN = re.compile(r'BV[a-zA-Z0-9]{10}')

def validate_bv(bv):
    """验证BV号格式：必须以BV开头，总共12个字符"""
    if not bv:
        return False
    if len(bv) != 12:
        return False
    if not bv.startswith('BV'):
        return False
    # BV号只包含大写字母和数字（BV后面部分）
    suffix = bv[2:]
    return all(c in '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ' for c in suffix)

def search_bilibili(keyword, max_retries=3):
    """搜索B站，返回页面HTML"""
    encoded_keyword = urllib.parse.quote(keyword)
    url = f'https://search.bilibili.com/all?keyword={encoded_keyword}&search_type=video'

    for attempt in range(max_retries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=15) as resp:
                html = resp.read().decode('utf-8', errors='ignore')
                return html
        except Exception as e:
            print(f"  请求失败 (尝试 {attempt+1}/{max_retries}): {e}")
            if attempt < max_retries - 1:
                wait = 3 * (attempt + 1)
                print(f"  等待 {wait} 秒后重试...")
                time.sleep(wait)
    return None

def extract_bv_numbers(html):
    """从HTML中提取所有BV号，去重并保持顺序"""
    if not html:
        return []
    matches = BV_PATTERN.findall(html)
    seen = set()
    result = []
    for bv in matches:
        if bv not in seen and validate_bv(bv):
            seen.add(bv)
            result.append(bv)
    return result

def search_acupoint_video(code, name, pinyin):
    """为单个穴位搜索视频BV号"""
    # 搜索关键词列表（按优先级）
    keywords = [
        f'{name}穴位针灸',
        f'{name}取穴',
        f'{name}针刺',
        f'{name}穴位',
        f'{name}针灸教程',
    ]

    for keyword in keywords:
        print(f"  搜索: {keyword}")
        html = search_bilibili(keyword)
        if html:
            bv_numbers = extract_bv_numbers(html)
            if bv_numbers:
                bv = bv_numbers[0]  # 取第一个
                print(f"  找到BV号: {bv}")
                return bv
            else:
                print(f"  未找到BV号")
        else:
            print(f"  搜索失败")

    return None

def main():
    results = {}
    total = len(acupoints)
    success = 0
    failed = []

    print(f"开始搜索 {total} 个穴位的B站视频BV号...")
    print("=" * 60)

    for i, (code, name, pinyin) in enumerate(acupoints, 1):
        print(f"\n[{i}/{total}] {code} - {name} ({pinyin})")

        bv = search_acupoint_video(code, name, pinyin)

        if bv:
            results[code] = bv
            success += 1
            print(f"  >> {code}: {bv}")
        else:
            failed.append((code, name))
            print(f"  >> {code}: 未找到视频")

        # 请求间隔，避免频率限制
        if i < total:
            delay = 2
            print(f"  等待 {delay} 秒...")
            time.sleep(delay)

    print("\n" + "=" * 60)
    print(f"搜索完成！成功: {success}/{total}")

    if failed:
        print(f"未找到视频的穴位 ({len(failed)}):")
        for code, name in failed:
            print(f"  - {code}: {name}")

    # 保存结果到JSON
    output_path = '/data/user/work/real_video_results.json'
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    print(f"\n结果已保存到: {output_path}")

    # 生成JavaScript替换代码
    js_path = '/data/user/work/video_map_replacement.js'
    generate_js_replacement(results, js_path, failed)
    print(f"JS替换代码已保存到: {js_path}")

def generate_js_replacement(results, js_path, failed):
    """生成JavaScript替换代码片段"""
    lines = []
    lines.append("// 穴位视频BV号映射 - 从B站搜索获取的真实视频")
    lines.append("// 自动生成，请替换原有的 acupointVideoMap")
    lines.append("const acupointVideoMap = {")

    # 按原始顺序输出
    for code, name, pinyin in acupoints:
        if code in results:
            lines.append(f'  "{code}": "{results[code]}",  // {name} ({pinyin})')
        else:
            lines.append(f'  // "{code}": "",  // {name} ({pinyin}) - 未找到视频')

    lines.append("};")

    with open(js_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')

if __name__ == '__main__':
    main()
