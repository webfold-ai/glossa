//! Narrow supplied-message profile using exact Glossa integrity gate.
//! No translation, glossary, ICU, HTML rendering, sanitizing, network or storage.
#[path = "../../src/engine/gate.rs"]
mod gate;
use std::collections::BTreeMap;
use gate::{IntegrityGate,GateViolation};
pub const MAX_INPUT:usize=8192;
#[repr(u32)]
#[derive(Debug,PartialEq,Eq,Clone,Copy)]
pub enum Outcome { Match=0, Invalid=1, SourceUnsupported=2, TranslationUnsupported=3, MissingSlot=4, ExtraneousSlot=5, TagSequence=6, NativeReview=7, Multiplicity=8 }
fn structure(s:&str)->Option<BTreeMap<&str,usize>> {
 let b=s.as_bytes();let mut i=0;let mut tokens=0;let mut tags:Vec<&str>=Vec::new();let mut slots=BTreeMap::new();
 while i<b.len() {
  match b[i] {
   b'{' => {
    let start=i+1; let end=start+b[start..].iter().position(|&c|c==b'}')?;
    let name=&s[start..end]; let n=name.as_bytes();
    if n.is_empty()||n.len()>64||!(n[0].is_ascii_alphabetic()||n[0]==b'_')||!n.iter().all(|c|c.is_ascii_alphanumeric()||matches!(*c,b'_'|b'.'|b'-')){return None}
    *slots.entry(name).or_insert(0)+=1;tokens+=1;i=end+1;
   },
   b'<' => {
    let start=i+1;let end=start+b[start..].iter().position(|&c|c==b'>')?;
    let tag=&s[start..end];let (close,name)=tag.strip_prefix('/').map_or((false,tag),|x|(true,x));
    if name.is_empty()||name.len()>4||!name.bytes().all(|c|c.is_ascii_digit()){return None}
    if close { if tags.pop()!=Some(name){return None} } else {tags.push(name);if tags.len()>32{return None}}
    tokens+=1;i=end+1;
   },
   b'}'|b'>' => return None,
   _ => {i+=1}
  }
  if tokens>128{return None}
 }
 if !tags.is_empty(){return None}Some(slots)
}
pub fn check(src:&str,tr:&str)->Outcome {
 use Outcome::*;
 if src.len()>MAX_INPUT||tr.len()>MAX_INPUT||src.trim().is_empty()||tr.trim().is_empty(){return Invalid}
 let Some(a)=structure(src) else{return SourceUnsupported};
 let Some(b)=structure(tr) else{return TranslationUnsupported};
 match IntegrityGate::validate(src,tr) {
  Ok(())=>if a==b {Match}else{Multiplicity},
  Err(GateViolation::MissingSlot{..})=>MissingSlot,
  Err(GateViolation::ExtraneousSlot{..})=>ExtraneousSlot,
  Err(GateViolation::UnclosedTag{..})=>TagSequence,
  Err(GateViolation::SecurityRisk{..}|GateViolation::GlossaryViolation{..})=>NativeReview,
 }
}
#[cfg(target_arch="wasm32")]
mod wasm {
 use super::*;
 static mut SRC:[u8;MAX_INPUT]=[0;MAX_INPUT];
 static mut TR:[u8;MAX_INPUT]=[0;MAX_INPUT];
 #[no_mangle]pub extern "C" fn source_ptr()->*mut u8{std::ptr::addr_of_mut!(SRC).cast()}
 #[no_mangle]pub extern "C" fn translation_ptr()->*mut u8{std::ptr::addr_of_mut!(TR).cast()}
 #[no_mangle]pub extern "C" fn input_capacity()->u32{MAX_INPUT as u32}
 // Single-request, non-shared module instance. No return values contain input text.
 #[no_mangle]pub extern "C" fn check_lengths(a:u32,b:u32)->u32 {
  let n=a as usize;let m=b as usize;
  let code=if n<=MAX_INPUT&&m<=MAX_INPUT {unsafe{
   let src=std::slice::from_raw_parts(source_ptr(),n);let tr=std::slice::from_raw_parts(translation_ptr(),m);
   match(std::str::from_utf8(src),std::str::from_utf8(tr)){(Ok(src),Ok(tr))=>check(src,tr),_=>Outcome::Invalid}
  }}else{Outcome::Invalid};
  unsafe{std::ptr::write_bytes(source_ptr(),0,MAX_INPUT);std::ptr::write_bytes(translation_ptr(),0,MAX_INPUT);}
  code as u32
 }
}
#[cfg(test)]
mod tests {
 use super::*;
 #[test] fn native_gate_is_not_full_structural_validation() {
  assert!(IntegrityGate::validate("{name} {name}","{name}").is_ok());
  assert_eq!(check("{name} {name}","{name}"),Outcome::Multiplicity);
  assert!(IntegrityGate::validate("<0>x","<0>y").is_ok());
  assert_eq!(check("<0>x","<0>y"),Outcome::SourceUnsupported);
 }
 #[test] fn actual_glossa_gate_and_strict_boundary() {
  let cases=[
   ("Hello {name}","Hola {name}",Outcome::Match),
   ("Welcome {name}: <0>Open</0>","ようこそ {name}: <0>開く</0>",Outcome::Match),
   ("{name} {count}","{count} {name}",Outcome::Match),
   ("{name} {count}","{name}",Outcome::MissingSlot),
   ("{name}","{name} {count}",Outcome::ExtraneousSlot),
   ("{name} {name}","{name}",Outcome::Multiplicity),
   ("{name}","{name} {name}",Outcome::Multiplicity),
   ("<0>x</0><1>y</1>","<1>x</1><0>y</0>",Outcome::TagSequence),
   ("<0>x","<0>y",Outcome::SourceUnsupported),
   ("<0>x</0>","<0>y</1>",Outcome::TranslationUnsupported),
   ("{n, plural, other {item}}","{n}",Outcome::SourceUnsupported),
   ("Hello","<b>Hello</b>",Outcome::TranslationUnsupported),
   ("Hello","javascript: text",Outcome::NativeReview),
   ("","hello",Outcome::Invalid),
  ];
  for (s,t,out) in cases {assert_eq!(check(s,t),out)}
  assert_eq!(check(&"x".repeat(MAX_INPUT+1),"x"),Outcome::Invalid);
  assert_eq!(check(&"{a}".repeat(129),"x"),Outcome::SourceUnsupported);
  assert_eq!(check(&format!("{}x{}","<0>".repeat(33),"</0>".repeat(33)),"x"),Outcome::SourceUnsupported);
 }
}
