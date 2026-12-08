# ExileCon 2026 - Charming the Snake
**Channel:** Path of Exile
**Date:** 2026-11-23
**Duration:** 1601s
**Language:** en
**URL:** https://www.youtube.com/watch?v=7ZTpdZCnfVE

---

[00:00:08] What is up, EEXOLCON? Are we enjoying the weekend so far? [cheering] Beautiful. I like to hear it. So, my name is Kaelan Hutchinson. I'm a senior rigging artist here at Grinding Gear Games. So, rigging is the step between modeling and animation. So, what we do is we take 3D models, we fit them with control systems, which are also known as rigs, and these rigs allow the animators to create their animations.

[00:00:37] So, today I'll be sharing with you our ribbon rig as well as the character who helped us shape it. And I have a feeling that you might know who I'm talking about. [snorts] When the fell serpent form of Queen Atziri came to us, it demanded a rig that could squash, stretch, coil, and twist as well as, of course, give the queen a whole lot of personality while doing so.

[00:01:03] The answer was to use our ribbon rig. However, because those crazy snake shapes are the defining feature of Atziri, it meant pushing those shapes to the extreme, which also meant pushing the ribbon rig to the extreme. In fact, further than we ever had before. But before we take a look at Atziri, let's have a look at some earlier examples of the ribbon in action.

[00:01:31] On the Constricted Shambler, we use ribbons for these snakes. So, the base of each ribbon is attached to the character while the tips are free to move around, which is how they behave independently here.

[00:01:47] On it that was Tul, the same kind of idea was used, except this time with eight arms. So, each of those arms has its own unique ribbon rig. And same deal here. So, each ribbon is to the shoulder of the character while the tips are free to move around. So, using the ribbon here means the animators can get that nice organic curvature in the arms as they swing.

[00:02:12] You'll also see in the animation file here each of those ribbons is color coded. Can you imagine trying to animate this scene if they were all the same color? No thanks.

[00:02:28] Also in this barrage attack, I really like the the way the animators created nuance in each arm. So, even though they all contribute to the same movement, they're unique enough that we can tell each of them apart. Again, that color coding coming in handy. For the flesh scrapers, we use ribbons for these giant tongues. So, same as the last two, the base of those ribbons are attached to the character, but this time the tip is planted on the ground. So, with two fixed ends, that middle section of the ribbon interpolates as the character bobs up and down.

[00:03:05] And naturally, we did some pretty gross stuff with it as well.

[00:03:12] On the twisted mistress, using the ribbon rig allowed us to capture the curve of a whip being cracked. In the animation file, you can see all of those controls being put to use.

[00:03:31] So, you may be wondering where are these shapes actually coming from? Well, here is the ribbon rig with all of those layers of control shown at once. And as you've seen, it's not just a one-off solution. It's a multi-use setup that we can adapt to a lot of different scenarios and it's useful for anything with some kind of length that needs control at different points along that length.

[00:03:57] So, the ribbon has four different layers of control of control and each of those layers is designed to give the animators a different style of control. We've got the box controls first. This is where the main shapes of the ribbon come from. Next, the aim controls. This is where the rotations come from.

[00:04:22] Then we have the spline IK. This is where we take those control positions and apply them to a joint chain. Lastly, the FK controls. This is where we take those joint positions and rotate them in a nested hierarchy. So I'll be going over each of these layers, explaining a little bit more about what they do, as well as some of the technical details behind how they do that behavior.

[00:04:48] There's also a bit of secret source in there, but I'll save that for later. So should we get back to Atziri? >> Yes. >> Okay. So what's the very first thing we need to do when animating anything, especially a giant snake tail? Well, we've got to block out the main shape of it. And this is where the first layer of control in the ribbon, the box controls, comes from.

[00:05:12] This is how we get all our main shapes. Now you'll see as I drag around the controls here, they all follow a subdivision hierarchy. So why do we need that? Well, if we don't have it, Atziri will slither along, but her tail will get left behind. That's not a great start. So we need to have these box controls influencing one another.

[00:05:39] Subdivision behavior works like this. The base and the tip control influence the middle control, while the middle and tip control influence the one in between it, and so on and so on. So at first, it might look like this kind of behavior is coming from Maya's native constraints, but this is actually a matrix setup.

[00:06:00] Um if the mention of a matrix gives you flashbacks to high school maths, Uh stress out too much. The way I like to think of it is that the stuff going into the matrix is telling it what style of movement we want, then the stuff coming out of the matrix are the actual instructions for achieving that movement. So, we're taking raw space information and we're converting it into transformations we can actually use on the rig.

[00:06:28] So, with this subdivision behavior, each box control is influenced by two others. So, we need a matrix setup with two parents and one child. I'm going to take you through the setup for the middle control, which means the two parents will be the base and tip control. So, let's fire up Maya.

[00:06:50] Right, so first of all, we're going to set up the influence from the first parent, that base control. What we'll do first is calculate the offset between the child and parent. And we do so by multiplying the child's world matrix by the parent's world inverse matrix. So, what this does is it places the child inside the parent space and gives us the offset between those two objects.

[00:07:15] Now, see that little green cross there? That's called a locator, and that's a little visual aid for us so we can make sure that matrix is behaving itself. So, currently this is just a static offset value, but we want the parent to influence it. So, what we're going to do is multiply that offset matrix by the world space matrix of the parent control. Now, let's see what the locator does.

[00:07:45] Great, so you'll see it's snapped into the correct position now. So, let's test the influence of that parent. So, you can see the offset is maintained, but now the base control is shifting it around. So, this is a good start. We've captured the influence of the first parent. Now, we need to do the second.

[00:08:03] We repeat those exact same steps, but this time for the other parent, the tip control. Find the offset between the parent and child, drive that offset with the parent, and I reckon we better add another locator so we can put it to the test. Now let's see what we get. Shift around that tip control, and now we have a second locator that is captured the tip influence.

[00:08:31] But we need a way of combining these two into one. The way we're going to do that is by adding these two matrices together. So what this does is it blends those two parent spaces together. Now we'll plug it into a locator so we can put it to the test, and the locator goes missing. That's because I need to set the weight on this node. So I'm going to set them to 0.5, which means each parent in the setup will have equal influence over that child.

[00:09:05] So now let's see what we get. Very nice. The locator follows along perfectly with that middle control, and we've evenly blended the translation and rotation of both parents. Now, see how I have manual control over the blending of those matrices? Well, we can really use that to our advantage. If I add an extra add matrix node, but this time blend between that offset space and the parent space itself, look what we get.

[00:09:41] Not only can we control which parent has more influence in the setup, but we can toggle away that offset entirely, which is going to physically shift the child closer to that parent. So if you want a particular distribution of box controls to achieve the shape you're going for, simply adjust that weight bias value, and those boxes will bunch up wherever you need them.

[00:10:08] So even though matrices are a fundamental part of all 3D transformations, we don't usually interact with them directly in rigging. But there are some pretty sweet benefits to doing so. The main one is having direct access to the transformation space. So that means we can create whatever kind of custom behavior we want.

[00:10:31] All right, let's try that animation again, but this time with our subdivision hierarchy. You'll see now we can pose out that S-shape and that series tail. But a big part of selling that serpentine slither is twist, right, which comes from rotations. And currently we don't have a way to handle that. This tail, the shape looks good, but it's just flat on the ground.

[00:10:53] So, this is where the second layer of control on the ribbon comes in, and that's the aim controls. So this is where we get our rotations from. You'll see here as I pose out the main shape of the tail, those aim controls are automatically rotating to point themselves down the tail. And how are we doing this?

[00:11:15] Well, you might have guessed, uh it's another matrix. But this time we're using an aim matrix. So the setup is slightly different. An aim matrix needs three things. It needs a starting position, it needs a forward direction, and it needs an up direction. So, how do we get those? Well, since we've already got the box control set up, we can use that as our starting point for setting up the aims.

[00:11:41] I'll lay down an aim matrix. I'll take my starting position from the first box control here, our starting point. And I'm going to pull the forward direction from the second box control here. So this is telling the aim where to point. And in this case it's pointing down the chain. So, now we just need that third thing, right? The up direction.

[00:12:04] How are we going to get that? Well, we'll test out the locator first. Looks like our forward is working. The forward axis on the aim is following along that second box control. So, for the up direction, what I'm doing here is I'm extracting the Y axis vector from the first box control. So, I'm literally just stealing the up direction from that first box control and using that to drive our up.

[00:12:33] So, why do we need an up direction? Well, the forward direction stays solid, but we don't have a way of twisting it without an up. So, this is telling it how to rotate around the forward direction. So, we better put this to the test as well.

[00:12:53] All right. You can see the forward direction is staying solid now, but we should also have twist. So, let's introduce some rotations to that first box control, and you can see the up direction is now following along. So, we've got our three things sorted, and our aim controls are working.

[00:13:14] So, let's give Eleri some twist. Right now, the translation on the box controls is posing out that S shape in her tail, and those aim controls are creating the rotations that propagate twist through her tail as she moves forward. Another really nice thing about Eleri is that bumpy texture. So, that helps us read the twist a lot better as well.

[00:13:37] We'll slow it down so we can admire the work here.

[00:13:44] You can almost imagine those controls overlaid on top, or is that just me? All right.

[00:13:58] So, ultimately, the final thing we need to export from Maya and actually use in the game engine is joints. So, this is the skeleton that drives the character skin in game, but currently, we just have control positions, right? So, how do we go from control positions to actual joint chain. Well, check it out.

[00:14:19] As I reshape Etziri's tail, you'll see that it follows a very smooth path. It's not jumping linearly from one control to the next. And that's because this shape isn't actually coming from the controls directly. It's instead coming from a NURBS curve that is driven by the controls. This is where the third layer of the ribbon comes in, the spline IK.

[00:14:44] So, remember those aim controls we set up? They drive a NURBS curve, which drives an IK handle, which drives a joint chain. So, what happens is as the shape of the curve changes, that IK handle automatically updates and tells the joint chain how to rotate to fit the shape of that curve. You can see it here. As I change around those box controls, that joint chain is reshaping to the curve accordingly.

[00:15:12] So, some very nice benefits to using spline IK. The main one here, that smooth interpolation between the controls so we can get organic curvature through Etziri's tail. Unfortunately though, it's no free lunch, and there are a couple of issues we have to deal with when using spline IK, specifically for Etziri.

[00:15:31] Check it out. As I move these box controls, we reshape the curve, but that tail is shrinking to keep its default length. And that's because even as the length of the curve changes, that joint chain will not stretch out to fix it. And this isn't necessarily bad behavior, but for something like Etziri, we definitely want to have the option to use the full range of that curve to get those that stretching working.

[00:15:58] So, the solution to this is going to be taking our positions from the NURBS curve instead of the IK handle. Let's take a look. So, what I'm going to do here is take advantage of something called a V parameter value. So, what this is is it it's a number value that tells us how far along the curve we are. So zero is the very start, one is the very end.

[00:16:24] What I'm doing is comparing the joint position to the curve and deriving a V value from that position. Then that V value is what we use to drive our new position. I've got another locator lined up of course so we can test it out. Now you'll see it's popped up exactly where the joint is. So we're on the right track.

[00:16:47] Now watch what happens as I increase and decrease that V value. You'll see now that locator shifts along the curve. All right. So now what if we apply that to all of the tail positions? Now if we increase and decrease the V values they'll shift up and down the curve accordingly. All right. Now let's use those V values to drive our joint chain. You'll see now the joint chain is stretched out to fill the entirety of the curve. So that's because even though the curve shape is changing those V values are staying the same.

[00:17:29] And because we can increase and decrease those V values we get this pretty sweet retraction behavior as an added bonus.

[00:17:41] So now when we reshape the main tail it's going to stretch out to fit the shape of the ribbon. Okay. So that's the first problem fixed. What about something else? Well, before we get to that we'll have a look at the animation here. So this is using the locked length which means the tail length stays at its default. You can see here even though the boxes are posed out that tail is not stretching to fit them.

[00:18:12] So we're only getting like half of the effect of this animation. Now if we use those V values with our unlocked length the tail stretches out fully, and particularly in that middle pose where her tail straightens out, we get the full effect of that shape. One thing I really like about this one is that contrast between the coiled position and the straightened position almost gives it like a whipping effect.

[00:18:35] So, that's the V values in action right there. Okay, another problem with using spline IK. We've got our length sorted, but we can't twist it. Let me show you. So, remember all of that lovely twisting we captured on the aim controls? Check it out. The joint chain is not twisting. And that's because the NURBS curve doesn't have an up direction to receive that rotation. So, how are we going to fix this?

[00:19:06] The solution here is actually combining two things we've already covered. The aim matrix and the V value. This is also where another very important component of the ribbon comes in, and that's the NURBS surface. So, when driven by the aim controls, the NURBS surface provides us all the same fluid shapes that the curve does, but it also provides us with an up direction, and that part is crucial. So, let's take a look at the solution here.

[00:19:37] First thing to do, find that V value. So, what I'm going to do is compare the joint position to the surface and derive a V value from it. So, remember this is going to tell us how far along the surface we are.

[00:20:02] All right, next thing to do is we're going to start constructing a new aim matrix. So, remember we need those three things, right? We're going to pull our starting position from the first joint here. We're going to pull the forward direction from the joint directly in front of it. But what about that up direction? This is the whole problem. We don't have one, so we can't get the twist. Well, we're going to take advantage of the surface normal here. So, the normal is a vector that is always perpendicular to the surface. And wait, we have the V value to tell us where we are on the surface, right? So, let's extract the surface normal from that point and use it to drive our up direction.

[00:20:40] Now, we'll plug that all into a locator and see what we get.

[00:20:47] All right, it's popped up in the correct position. But now the moment of truth, let's rotate that aim and you'll see our locator now follows along with the twist of the surface. So, now we've correctly transferred the twist from the aim controls onto the joint chain.

[00:21:08] Now, let me tell you this animation is one that we went back and forth with the animation department on a lot. Um they were going crazy with these twisty corkscrews and we were just trying to keep the tail from exploding. Um pretty much every point on the tail in this animation has a different up direction, but since we have those aim matrices set up to handle it, they can go crazy with those corkscrews.

[00:21:36] Once again, we'll slow it down for effect.

[00:21:49] All right, so currently we have translation and rotation at each point on the ribbon. We've got smooth interpolation between those points and we even have a few nifty length and twist features. But we are missing something very fundamental, the bread and butter of all rigging, the simple FK chain. So, what the FK chain is is it's a nested hierarchy where any given control will influence all of the children underneath it.

[00:22:22] But in our last step, we ended up with a joint chain, right? So, how do we take those chain positions and apply them to the FK controls? Well, if we use constraints to do so, we run into this problem. You'll see as I shape the joint chain here, it correctly repositions these FK controls. But if we try and move the FK controls, they don't move with one another because those constraints are overriding the FK hierarchy behavior.

[00:22:51] The solution? Well, what we're going to do instead is we're going to take each joint position and use it to influence the offset group for each FK control in the hierarchy. Now let's see what we get. Our top-level controls reshape the FK control chain, but the FK control chain still respects itself as we all should.

[00:23:17] You reckon it's time I get to the secret source? >> No. >> Okay. Beautiful. Well, check it out. There's actually an extra influence on those FK controls.

[00:23:32] This influence is coming from our sine node. So, what is the sine node? Well, sine node is an in-house Maya node we have that allows us to model sine and cosine wave behavior, and it also provides us with attributes for reshaping those waves. So, by treating each point on the tail as a different point on the sine wave, we can pump those sine wave shapes through the tail and get some pretty sweet stuff basically for free.

[00:24:03] So, if you're in a hurry, just pump some sine attributes through the tail, and you get a pretty sweet slithering going on without manually adjusting any of the controls. So, now that we've had a step through each layer of the ribbon, it's probably about time we tie a bow on it. Let's have a look at the final structure.

[00:24:25] We've got those box controls giving us the main shape of the ribbon. We've got the aim controls, which define the rotations along that shape. Then we've got the spline IK, where we take those control positions and apply them to a joint chain. And then that joint chain drives the FK control hierarchy before finally the FK controls drive the final export chain, which is the actual thing that ends up in game animating at

[00:24:49] Zeri. Now, because the ribbon design is modular with each layer having its own job, that means you can pick and choose what kind of behavior you want on your ribbon. So because at Zeri's tail is what we refer to as a hero ribbon, that means we put everything in there, so the animators have all the tools they need to really capture her performance.

[00:25:12] So as you've seen, each layer here is serving a purpose. It's inheriting all of the movement from the previous control layers. It's creating some kind of additional functionality on top or fixing something we didn't like about the previous layers. Most of them are leaning on matrices for that custom transformation behavior, and each layer also has its own unique control shapes because with so much going on on screen, you know, sometimes we want to make the the animator's lives easier.

[00:25:41] Only sometimes. So next time you take on the queen, think of all those ribbon layers at work under her tail. But don't you get too distracted because she might just whack you with it. Thank you so much for listening, Excel Con. A few shout outs before I get out of here. [applause]

[00:26:09] A few shout outs before I get out of here. Firstly, John Esposito too has been developing the ribbon for years, and he helped me a lot with the setup on Zeri. Also Nyung Nguyen, her and I have had a lot of conversations about the ribbon and it really helped me wrap my head around it. Lastly, all of the animators who pushed this rig to the extreme and helped us to bring Zeri to life, thank you so much.

[00:26:31] Cheers XSOCon. Enjoy the rest of the weekend. Thank you. >> [applause]