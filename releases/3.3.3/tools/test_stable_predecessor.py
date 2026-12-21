"""Offline identity tests. Read predecessor objects as data, never create a ref."""
import importlib.util
import json
from pathlib import Path
import subprocess
import unittest

HERE=Path(__file__).resolve().parent
REPO=HERE.parents[2]
CONF=json.loads((HERE.parent/'COHORT_INPUTS.json').read_bytes())
PRE=REPO/'releases'/CONF['predecessor_cohort']

def load(path):
    spec=importlib.util.spec_from_file_location('tested_basis',path/'release_basis.py')
    mod=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

rb=load(HERE)
old=load(PRE/'tools')

def identity(conf):
    return rb.release_identity(conf, HERE.parent.name)

class NativePredecessor(unittest.TestCase):
    def test_real_predecessor(self):
        pin=CONF['native_predecessor_tag_object']
        blob=subprocess.check_output(['git','-C',str(REPO),'cat-file','tag',pin])
        obj=identity(CONF)
        rb.check_tag(blob,pin,CONF['native_predecessor_cut'],CONF['native_predecessor'],obj)
        self.assertEqual(obj.predecessor,CONF['predecessor_cohort'])
        self.assertEqual(obj.predecessor_line,CONF['predecessor_cohort'])
        self.assertEqual(obj.destinations(rb.NATIVE),{'cut': obj.native_tag})
        self.assertIsNone(obj.ordinal)
        self.assertIsNone(obj.record_binding()['version_line_selector'])
        self.assertIsNone(obj.record_binding()['rc_branch'])
        for key,value in (('native_predecessor_tag_object','b'*40),('native_predecessor','b'*40),
                          ('native_predecessor_cut','other/v'+obj.predecessor)):
            changed={**CONF,key:value}
            with self.subTest(key=key), self.assertRaises(rb.BasisRefusal):
                rb.check_tag(blob,changed['native_predecessor_tag_object'],changed['native_predecessor_cut'],
                             changed['native_predecessor'],obj)

    def test_old_unmodified_refusal(self):
        with self.assertRaisesRegex(old.BasisRefusal,'predecessor cut is stable'):
            old.release_identity(CONF,HERE.parent.name)

    def test_rc_to_stable_unchanged(self):
        cfg=json.loads((PRE/'COHORT_INPUTS.json').read_bytes())
        new=rb.release_identity(cfg,PRE.name)
        prev=old.release_identity(cfg,PRE.name)
        self.assertEqual(new.record_binding(),prev.record_binding())
        self.assertEqual(new.native_annotation('source\n'),prev.native_annotation('source\n'))

    def test_incomplete_or_contradictory_declarations(self):
        for k,v in [('native_predecessor_profile','stable-v2'),('native_predecessor_cut','other/v3.3.2'),
                    ('construction_scope','published'),('native_predecessor_selector',None),
                    ('native_predecessor_selector_standing','none'),('release_branch',True),
                    ('native_predecessor',CONF['native_predecessor_tag_object']),
                    ('native_predecessor_tag_object','a'*39),('native_predecessor','0'*40),
                    ('manager_distribution_version',PRE.name),('predecessor_cohort','3.3.1-rc.1')]:
            with self.subTest(field=k,value=v), self.assertRaises(rb.BasisRefusal):
                identity({**CONF,k:v})
        for k in ('predecessor_tag_objects','source_predecessor','native_predecessor_cut','native_predecessor_tag_object',
                  'native_predecessor_profile','native_predecessor'):
            with self.subTest(omitted=k), self.assertRaises(rb.BasisRefusal):
                identity({a:b for a,b in CONF.items() if a!=k})

    def test_predecessor_tags(self):
        pins=CONF['predecessor_tag_objects']
        for name,pin in pins.items():
            tag=f"{name}/v{CONF['predecessor_cohort']}"
            target=CONF['native_predecessor'] if name==rb.NATIVE else CONF['source_predecessor']
            blob=subprocess.check_output(['git','-C',str(REPO),'cat-file','tag',pin])
            rb.check_tag(blob,pin,tag,target,identity(CONF))
        for changed in ({}, {**pins,'other':'a'*40}, {**pins,rb.NATIVE:'a'*40},
                        {**pins,'purpose_context':pins['stdo_skills']}, {**pins,'stdo_skills':None}):
            with self.subTest(changed=changed), self.assertRaises(rb.BasisRefusal):
                identity({**CONF,'predecessor_tag_objects':changed})

    def test_line_order(self):
        for line in (CONF['version'],'99.0.1'):
            with self.subTest(line=line), self.assertRaisesRegex(rb.BasisRefusal,'not below'):
                identity({**CONF,'predecessor_cohort':line,'native_predecessor_cut':rb.NATIVE+'/v'+line})

    def test_stable_line_collision(self):
        candidate=identity(CONF)
        rb.fresh_line({},candidate)
        for ref in (candidate.native_tag,candidate.native_tag+'-rc.1','refs/tags/'+candidate.cut):
            with self.subTest(ref=ref), self.assertRaises(rb.BasisRefusal):
                rb.fresh_line({ref:'c'*40},candidate)

if __name__=='__main__':
    unittest.main(verbosity=2)
