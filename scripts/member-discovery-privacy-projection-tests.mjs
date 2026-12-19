import test from 'node:test';
import assert from 'node:assert/strict';
import { projectDiscoverableMember, escapeDiscoveryFilter } from '../server/memberPrivacy.mjs';
const profile = { _id:'profile', accountId:'internal-account-id', displayName:'Member', age:30, gender:'female', country:'Uganda', region:'Kampala', language:'English', bio:'Bio', deenValues:'Values', familyBackground:'Private', marriageGoals:'Goals', preferences:{secret:true}, verificationStatus:'verified', waliStatus:'connected', chapterId:'chapter', discoveryFieldVisibility:{} };
test('discovery defaults to public profile identity only and excludes internal account identifiers', () => {
 const result=projectDiscoverableMember(profile);
 assert.deepEqual(Object.keys(result).sort(), ['_id','displayName'].sort());
 assert.equal(result.accountId,undefined);
});
test('private profiles are excluded even when individual fields are opted in', () => {
 const result=projectDiscoverableMember({...profile,profileVisibility:'private',discoveryFieldVisibility:{age:true,bio:true},discoveryBioVisible:true});
 assert.equal(result,null);
});
test('member-visible profiles retain explicit field consent behavior', () => {
 const result=projectDiscoverableMember({...profile,profileVisibility:'members',discoveryFieldVisibility:{age:true,bio:true}});
 assert.equal(result.age,30); assert.equal(result.bio,'Bio'); assert.equal(result.accountId,undefined);
});
test('only individually opted-in fields are exposed', () => {
 const result=projectDiscoverableMember({...profile,discoveryFieldVisibility:{age:true,country:true,bio:true}});
 assert.equal(result.age,30); assert.equal(result.country,'Uganda'); assert.equal(result.bio,'Bio');
 for(const field of ['accountId','gender','region','language','deenValues','marriageGoals','familyBackground','preferences','chapterId','verificationStatus','waliStatus']) assert.equal(result[field],undefined);
});
test('legacy consent applies only to bio, deen and marriage goals', () => {
 const result=projectDiscoverableMember({...profile,discoveryBioVisible:true,discoveryDeenVisible:true,discoveryGoalsVisible:true});
 assert.equal(result.bio,'Bio'); assert.equal(result.deenValues,'Values'); assert.equal(result.marriageGoals,'Goals'); assert.equal(result.age,undefined);
});
test('projection accepts Mongoose-like toObject documents', () => {
 const result=projectDiscoverableMember({toObject:()=>({...profile,discoveryFieldVisibility:{gender:true}})});
 assert.equal(result.gender,'female'); assert.equal(result.familyBackground,undefined); assert.equal(result.accountId,undefined);
});
test('filter text is escaped as literal regex input', () => {
 const value='Kampala.*[test]\\'; const escaped=escapeDiscoveryFilter(value);
 assert.ok(new RegExp(escaped).test(value)); assert.notEqual(escaped,value); assert.equal(escapeDiscoveryFilter('A.B'),'A\\.B');
});
